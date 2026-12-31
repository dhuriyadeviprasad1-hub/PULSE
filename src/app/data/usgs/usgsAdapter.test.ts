import { describe, expect, it, vi } from "vitest";

import {
  createUsgsAdapter,
  UsgsAdapterError,
  parseUsgsFeed,
  USGS_ALL_DAY_URL,
} from "./usgsAdapter";
import {
  EXPECTED_VALID_USGS_EVENT,
  MALFORMED_USGS_FEATURE,
  MISSING_OPTIONAL_USGS_FEATURE,
  VALID_USGS_FEED,
  VALID_USGS_FEATURE,
} from "./fixtures";

function response(
  value: unknown,
  init: ResponseInit = {},
): Response {
  return new Response(JSON.stringify(value), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

describe("USGS adapter", () => {
  it("normalizes valid records and preserves source identity, links, units, and timestamps", () => {
    const events = parseUsgsFeed(
      VALID_USGS_FEED,
      "2026-12-31T00:00:00.000Z",
    );

    expect(events).toEqual([
      {
        ...EXPECTED_VALID_USGS_EVENT,
        fetchedAt: "2026-12-31T00:00:00.000Z",
      },
    ]);
  });

  it("handles missing optional properties without inventing values", () => {
    const events = parseUsgsFeed(
      {
        type: "FeatureCollection",
        features: [MISSING_OPTIONAL_USGS_FEATURE],
      },
      "2026-12-31T00:00:00.000Z",
    );

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      id: "usgs:us7000minimal",
      sourceId: "us7000minimal",
      sourceStatus: "automatic",
      latitude: 20,
      longitude: 10,
      occurredAt: "2025-12-31T00:00:00.000Z",
      fetchedAt: "2026-12-31T00:00:00.000Z",
    });
    expect(events[0]?.magnitude).toBeUndefined();
    expect(events[0]?.depthKm).toBeUndefined();
    expect(events[0]?.locationName).toBeUndefined();
    expect(events[0]?.sourceUrl).toBeUndefined();
  });

  it("skips malformed features without crashing valid records", () => {
    const events = parseUsgsFeed(
      {
        type: "FeatureCollection",
        features: [MALFORMED_USGS_FEATURE, VALID_USGS_FEATURE],
      },
      "2026-12-31T00:00:00.000Z",
    );

    expect(events).toHaveLength(1);
    expect(events[0]?.sourceId).toBe("us7000test");
  });

  it("rejects invalid GeoJSON structures", () => {
    expect(() =>
      parseUsgsFeed({ type: "FeatureCollection", features: {} }, "2026-01-01"),
    ).toThrowError(
      expect.objectContaining({ code: "INVALID_GEOJSON" }),
    );
  });

  it("returns an empty successful result for a legitimate empty feed", () => {
    expect(
      parseUsgsFeed(
        { type: "FeatureCollection", features: [] },
        "2026-12-31T00:00:00.000Z",
      ),
    ).toEqual([]);
  });

  it("distinguishes HTTP, invalid JSON, and network failures", async () => {
    const httpAdapter = createUsgsAdapter({
      fetchImpl: vi.fn().mockResolvedValue(
        new Response("error", { status: 503 }),
      ),
    });
    await expect(httpAdapter.fetch()).rejects.toMatchObject({ code: "HTTP" });

    const jsonAdapter = createUsgsAdapter({
      fetchImpl: vi.fn().mockResolvedValue(
        new Response("{", {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    });
    await expect(jsonAdapter.fetch()).rejects.toMatchObject({
      code: "INVALID_JSON",
    });

    const networkAdapter = createUsgsAdapter({
      fetchImpl: vi.fn().mockRejectedValue(new Error("offline")),
    });
    await expect(networkAdapter.fetch()).rejects.toMatchObject({
      code: "NETWORK",
    });
  });

  it("uses a fresh in-memory cache without repeated requests", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      response(VALID_USGS_FEED, {
        headers: {
          "Cache-Control": "public, max-age=60",
          "Last-Modified": "Wed, 31 Dec 2026 00:00:00 GMT",
        },
      }),
    );
    const adapter = createUsgsAdapter({
      fetchImpl,
      now: () => Date.parse("2026-12-31T00:00:00.000Z"),
    });

    await adapter.fetch();
    const second = await adapter.fetch();

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(second.cacheStatus).toBe("fresh");
  });

  it("sends validators and uses a cached result on 304", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        response(VALID_USGS_FEED, {
          headers: {
            "Cache-Control": "public, max-age=0",
            "Last-Modified": "Wed, 31 Dec 2026 00:00:00 GMT",
            ETag: '"usgs-1"',
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response(null, {
          status: 304,
          headers: {
            "Cache-Control": "public, max-age=60",
            "Last-Modified": "Wed, 31 Dec 2026 00:00:00 GMT",
            ETag: '"usgs-1"',
          },
        }),
      );
    let time = Date.parse("2026-12-31T00:00:00.000Z");
    const adapter = createUsgsAdapter({
      fetchImpl,
      now: () => time,
    });

    await adapter.fetch();
    time += 1;
    const result = await adapter.fetch();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[1]?.[0]).toBe(USGS_ALL_DAY_URL);
    expect(
      (fetchImpl.mock.calls[1]?.[1]?.headers as Headers).get(
        "If-Modified-Since",
      ),
    ).toBe("Wed, 31 Dec 2026 00:00:00 GMT");
    expect(
      (fetchImpl.mock.calls[1]?.[1]?.headers as Headers).get(
        "If-None-Match",
      ),
    ).toBe('"usgs-1"');
    expect(result.cacheStatus).toBe("revalidated");
    expect(result.events[0]?.sourceId).toBe("us7000test");
  });

  it("revalidates no-cache entries even when max-age is present", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        response(VALID_USGS_FEED, {
          headers: {
            "Cache-Control": "no-cache, max-age=60",
            "Last-Modified": "Wed, 31 Dec 2026 00:00:00 GMT",
          },
        }),
      )
      .mockResolvedValueOnce(
        new Response(null, {
          status: 304,
          headers: {
            "Cache-Control": "no-cache, max-age=60",
            "Last-Modified": "Wed, 31 Dec 2026 00:00:00 GMT",
          },
        }),
      );
    const adapter = createUsgsAdapter({
      fetchImpl,
      now: () => Date.parse("2026-12-31T00:00:00.000Z"),
    });

    await adapter.fetch();
    const result = await adapter.fetch();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(result.cacheStatus).toBe("revalidated");
  });

  it("throws a typed error for 304 without a cache", async () => {
    const adapter = createUsgsAdapter({
      fetchImpl: vi.fn().mockResolvedValue(
        new Response(null, { status: 304 }),
      ),
    });

    await expect(adapter.fetch()).rejects.toBeInstanceOf(UsgsAdapterError);
    await expect(adapter.fetch()).rejects.toMatchObject({
      code: "INVALID_GEOJSON",
    });
  });
});
