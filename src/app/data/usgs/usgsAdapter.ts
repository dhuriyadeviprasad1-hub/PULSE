import type { PulseEvent } from "../../events/event";

export const USGS_ALL_DAY_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

export type UsgsAdapterErrorCode =
  | "ABORTED"
  | "HTTP"
  | "INVALID_GEOJSON"
  | "INVALID_JSON"
  | "NETWORK"
  | "TIMEOUT";

export class UsgsAdapterError extends Error {
  constructor(
    public readonly code: UsgsAdapterErrorCode,
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "UsgsAdapterError";
  }
}

type UsgsCacheEntry = {
  events: readonly PulseEvent[];
  expiresAt: number;
  lastModified?: string;
  etag?: string;
  mustRevalidate: boolean;
};

export type UsgsFetchResult = {
  events: readonly PulseEvent[];
  cacheStatus: "fresh" | "revalidated" | "network";
  fetchedAt: string;
};

type UsgsAdapterOptions = {
  fetchImpl?: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
};

type FetchUsgsOptions = {
  signal?: AbortSignal;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function validHttpUrl(value: unknown): string | undefined {
  const candidate = stringValue(value);
  if (!candidate) {
    return undefined;
  }
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function isoFromMillis(value: unknown): string | undefined {
  const millis = finiteNumber(value);
  if (millis === undefined) {
    return undefined;
  }
  const date = new Date(millis);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function splitSourceList(value: unknown): readonly string[] | undefined {
  const text = stringValue(value);
  if (!text) {
    return undefined;
  }
  const items = text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : undefined;
}

function titleFor(
  title: string | undefined,
  magnitude: number | undefined,
  locationName: string | undefined,
  sourceId: string,
) {
  if (title) {
    return title;
  }
  if (magnitude !== undefined && locationName) {
    return `M ${magnitude} - ${locationName}`;
  }
  if (magnitude !== undefined) {
    return `M ${magnitude}`;
  }
  if (locationName) {
    return `Earthquake - ${locationName}`;
  }
  return `USGS earthquake ${sourceId}`;
}

function normalizeFeature(
  feature: unknown,
  fetchedAt: string,
): PulseEvent | null {
  if (!isRecord(feature) || feature.type !== "Feature") {
    return null;
  }
  const sourceId = stringValue(feature.id);
  const properties = isRecord(feature.properties) ? feature.properties : null;
  const geometry = isRecord(feature.geometry) ? feature.geometry : null;
  if (!sourceId || !properties || !geometry) {
    return null;
  }
  if (
    geometry.type !== "Point" ||
    !Array.isArray(geometry.coordinates) ||
    geometry.coordinates.length < 2
  ) {
    return null;
  }

  const longitude = finiteNumber(geometry.coordinates[0]);
  const latitude = finiteNumber(geometry.coordinates[1]);
  if (
    longitude === undefined ||
    latitude === undefined ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    return null;
  }

  const occurredAt = isoFromMillis(properties.time);
  if (!occurredAt) {
    return null;
  }
  const magnitude = finiteNumber(properties.mag);
  const depthKm = finiteNumber(geometry.coordinates[2]);
  const locationName = stringValue(properties.place);
  const title = titleFor(
    stringValue(properties.title),
    magnitude,
    locationName,
    sourceId,
  );
  const sourceUrl = validHttpUrl(properties.url);
  const sourceDetailUrl = validHttpUrl(properties.detail);
  const sourceIds = splitSourceList(properties.ids);
  const sourceContributors = splitSourceList(properties.sources);

  return {
    id: `usgs:${sourceId}`,
    sourceId,
    sourceName: "U.S. Geological Survey",
    sourceUrl,
    sourceDetailUrl,
    sourceNetwork: stringValue(properties.net),
    sourceContributors,
    sourceIds,
    sourceStatus: stringValue(properties.status),
    sourceType: stringValue(properties.type),
    category: "earthquake",
    title,
    locationName,
    latitude,
    longitude,
    occurredAt,
    updatedAt: isoFromMillis(properties.updated),
    fetchedAt,
    magnitude,
    magnitudeType: stringValue(properties.magType),
    depthKm,
    attribution: "Credit: U.S. Geological Survey",
    rightsBoundary: "CONDITIONAL_CONTRIBUTOR_REVIEW",
  };
}

function aliasesFor(event: PulseEvent): readonly string[] {
  return [
    event.sourceId ?? "",
    ...(event.sourceIds ?? []),
  ].filter(Boolean);
}

function deduplicate(events: readonly PulseEvent[]): readonly PulseEvent[] {
  const ordered = [...events].sort((left, right) =>
    (right.updatedAt ?? right.occurredAt).localeCompare(
      left.updatedAt ?? left.occurredAt,
    ),
  );
  const aliasToEvent = new Map<string, PulseEvent>();
  const result: PulseEvent[] = [];

  for (const event of ordered) {
    const aliases = aliasesFor(event);
    const existing = aliases
      .map((alias) => aliasToEvent.get(alias))
      .find((candidate) => candidate !== undefined);
    if (existing) {
      continue;
    }
    result.push(event);
    aliases.forEach((alias) => aliasToEvent.set(alias, event));
  }
  return result;
}

export function parseUsgsFeed(
  value: unknown,
  fetchedAt: string,
): readonly PulseEvent[] {
  if (
    !isRecord(value) ||
    value.type !== "FeatureCollection" ||
    !Array.isArray(value.features)
  ) {
    throw new UsgsAdapterError(
      "INVALID_GEOJSON",
      "USGS response is not a valid GeoJSON FeatureCollection.",
    );
  }

  const events = value.features
    .map((feature) => normalizeFeature(feature, fetchedAt))
    .filter((event): event is PulseEvent => event !== null);
  return deduplicate(events);
}

function parseMaxAge(value: string | null): number | undefined {
  const match = value?.match(/(?:^|,)\s*max-age=(\d+)/i);
  if (!match) {
    return undefined;
  }
  return Number(match[1]) * 1000;
}

function cacheControlAllowsStorage(value: string | null) {
  if (!value) {
    return false;
  }
  const directives = value.toLowerCase();
  return !directives.includes("no-store");
}

function cacheControlRequiresRevalidation(value: string | null) {
  return value?.toLowerCase().includes("no-cache") ?? false;
}

function abortError(error: unknown): UsgsAdapterError {
  if (error instanceof UsgsAdapterError) {
    return error;
  }
  return new UsgsAdapterError(
    "NETWORK",
    "USGS request failed.",
    error,
  );
}

export function createUsgsAdapter(options: UsgsAdapterOptions = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  const timeoutMs = options.timeoutMs ?? 10_000;
  let cacheEntry: UsgsCacheEntry | undefined;

  return {
    async fetch({
      signal,
    }: FetchUsgsOptions = {}): Promise<UsgsFetchResult> {
      const currentTime = now();
      if (
        cacheEntry &&
        !cacheEntry.mustRevalidate &&
        cacheEntry.expiresAt > currentTime
      ) {
        return {
          events: cacheEntry.events,
          cacheStatus: "fresh",
          fetchedAt: new Date(currentTime).toISOString(),
        };
      }

      const controller = new AbortController();
      const externalAbort = () => controller.abort();
      if (signal?.aborted) {
        throw new UsgsAdapterError("ABORTED", "USGS request aborted.");
      }
      signal?.addEventListener("abort", externalAbort, { once: true });
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      const headers = new Headers();
      if (cacheEntry?.lastModified) {
        headers.set("If-Modified-Since", cacheEntry.lastModified);
      }
      if (cacheEntry?.etag) {
        headers.set("If-None-Match", cacheEntry.etag);
      }

      let response: Response;
      try {
        response = await fetchImpl(USGS_ALL_DAY_URL, {
          headers,
          signal: controller.signal,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          if (signal?.aborted) {
            throw new UsgsAdapterError("ABORTED", "USGS request aborted.", error);
          }
          throw new UsgsAdapterError("TIMEOUT", "USGS request timed out.", error);
        }
        throw abortError(error);
      } finally {
        clearTimeout(timeout);
        signal?.removeEventListener("abort", externalAbort);
      }

      if (response.status === 304) {
        if (!cacheEntry) {
          throw new UsgsAdapterError(
            "INVALID_GEOJSON",
            "USGS returned 304 without a cached response.",
          );
        }
        const maxAge = parseMaxAge(response.headers.get("Cache-Control"));
        const cacheControl = response.headers.get("Cache-Control");
        cacheEntry = {
          ...cacheEntry,
          expiresAt:
            maxAge === undefined
              ? currentTime
              : currentTime + maxAge,
          lastModified:
            response.headers.get("Last-Modified") ??
            cacheEntry.lastModified,
          etag: response.headers.get("ETag") ?? cacheEntry.etag,
          mustRevalidate:
            cacheControl === null
              ? cacheEntry.mustRevalidate
              : cacheControlRequiresRevalidation(cacheControl),
        };
        return {
          events: cacheEntry.events,
          cacheStatus: "revalidated",
          fetchedAt: new Date(currentTime).toISOString(),
        };
      }

      if (!response.ok) {
        throw new UsgsAdapterError(
          "HTTP",
          `USGS request returned HTTP ${response.status}.`,
        );
      }

      let value: unknown;
      try {
        value = await response.json();
      } catch (error) {
        throw new UsgsAdapterError(
          "INVALID_JSON",
          "USGS response did not contain valid JSON.",
          error,
        );
      }
      const fetchedAt = new Date(currentTime).toISOString();
      const events = parseUsgsFeed(value, fetchedAt);
      const cacheControl = response.headers.get("Cache-Control");
      const maxAge = parseMaxAge(cacheControl);
      if (cacheControlAllowsStorage(cacheControl) && maxAge !== undefined) {
        cacheEntry = {
          events,
          expiresAt: currentTime + maxAge,
          lastModified: response.headers.get("Last-Modified") ?? undefined,
          etag: response.headers.get("ETag") ?? undefined,
          mustRevalidate: cacheControlRequiresRevalidation(cacheControl),
        };
      } else {
        cacheEntry = undefined;
      }

      return {
        events,
        cacheStatus: "network",
        fetchedAt,
      };
    },
  };
}
