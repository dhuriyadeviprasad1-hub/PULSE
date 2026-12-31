import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { PulseEvent } from "../../events/event";
import {
  DEFAULT_USGS_PUBLICATION_POLICY,
  type UsgsPublicationPolicy,
} from "./publicationPolicy";
import {
  useUsgsEarthquakes,
  type UsgsAdapterLike,
} from "./useUsgsEarthquakes";
import type { UsgsFetchResult } from "./usgsAdapter";

const event: PulseEvent = {
  id: "usgs:us7000test",
  sourceId: "us7000test",
  sourceName: "U.S. Geological Survey",
  sourceUrl: "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
  category: "earthquake",
  title: "Test earthquake",
  locationName: "Test location",
  latitude: 1,
  longitude: 2,
  occurredAt: "2026-12-31T00:00:00.000Z",
  rightsBoundary: "CONDITIONAL_CONTRIBUTOR_REVIEW",
};

const explicitPolicy: UsgsPublicationPolicy = {
  kind: "EXPLICIT_APPROVAL",
  approvedSourceIds: ["us7000test"],
  reviewedAt: "2026-12-31T00:00:00.000Z",
  reviewReference: "documented-test-review",
};

function result(
  events: readonly PulseEvent[],
): UsgsFetchResult {
  return {
    events,
    cacheStatus: "network",
    fetchedAt: "2026-12-31T00:00:00.000Z",
  };
}

describe("useUsgsEarthquakes", () => {
  it("starts loading and reaches rights-pending for conditional records", async () => {
    let resolve!: (value: UsgsFetchResult) => void;
    const adapter: UsgsAdapterLike = {
      fetch: vi.fn(
        () =>
          new Promise<UsgsFetchResult>((done) => {
            resolve = done;
          }),
      ),
    };
    const { result: hook } = renderHook(() =>
      useUsgsEarthquakes(
        adapter,
        true,
        DEFAULT_USGS_PUBLICATION_POLICY,
      ),
    );

    expect(hook.current.status).toBe("loading");
    await act(async () => resolve(result([event])));
    await waitFor(() =>
      expect(hook.current.status).toBe("rights-pending"),
    );
    expect(hook.current.loadedCount).toBe(1);
    expect(hook.current.eligibleEvents).toEqual([]);
  });

  it("handles a legitimate empty feed", async () => {
    const adapter: UsgsAdapterLike = {
      fetch: vi.fn().mockResolvedValue(result([])),
    };
    const { result: hook } = renderHook(() =>
      useUsgsEarthquakes(
        adapter,
        true,
        DEFAULT_USGS_PUBLICATION_POLICY,
      ),
    );

    await waitFor(() => expect(hook.current.status).toBe("empty"));
  });

  it("distinguishes network failure from empty success", async () => {
    const adapter: UsgsAdapterLike = {
      fetch: vi.fn().mockRejectedValue(
        Object.assign(new Error("offline"), { code: "NETWORK" }),
      ),
    };
    const { result: hook } = renderHook(() =>
      useUsgsEarthquakes(
        adapter,
        true,
        DEFAULT_USGS_PUBLICATION_POLICY,
      ),
    );

    await waitFor(() => expect(hook.current.status).toBe("error"));
    expect(hook.current.errorCode).toBe("NETWORK");
  });

  it("keeps last success and marks stale after refresh failure", async () => {
    const adapter: UsgsAdapterLike = {
      fetch: vi
        .fn()
        .mockResolvedValueOnce(result([event]))
        .mockRejectedValueOnce(
          Object.assign(new Error("offline"), { code: "NETWORK" }),
        ),
    };
    const { result: hook } = renderHook(() =>
      useUsgsEarthquakes(adapter, true, explicitPolicy),
    );
    await waitFor(() => expect(hook.current.status).toBe("ready"));

    await act(async () => hook.current.refresh());
    await waitFor(() => expect(hook.current.status).toBe("stale"));
    expect(hook.current.eligibleEvents).toEqual([event]);
    expect(hook.current.lastSuccessfulEligibleCount).toBe(1);
  });

  it("does not let an outdated request overwrite a newer result", async () => {
    let resolveOld!: (value: UsgsFetchResult) => void;
    let resolveNew!: (value: UsgsFetchResult) => void;
    const adapter: UsgsAdapterLike = {
      fetch: vi
        .fn()
        .mockImplementationOnce(
          () =>
            new Promise<UsgsFetchResult>((done) => {
              resolveOld = done;
            }),
        )
        .mockImplementationOnce(
          () =>
            new Promise<UsgsFetchResult>((done) => {
              resolveNew = done;
            }),
        ),
    };
    const { result: hook } = renderHook(() =>
      useUsgsEarthquakes(adapter, true, explicitPolicy),
    );
    await act(async () => hook.current.refresh());
    await act(async () =>
      resolveNew({
        ...result([event]),
        fetchedAt: "2026-12-31T00:01:00.000Z",
      }),
    );
    await waitFor(() => expect(hook.current.status).toBe("ready"));

    await act(async () =>
      resolveOld({
        ...result([]),
        fetchedAt: "2026-12-31T00:00:00.000Z",
      }),
    );
    expect(hook.current.status).toBe("ready");
    expect(hook.current.eligibleEvents).toEqual([event]);
  });

  it("aborts the active request on disposal", async () => {
    let signal: AbortSignal | undefined;
    const adapter: UsgsAdapterLike = {
      fetch: vi.fn(({ signal: requestSignal } = {}) => {
        signal = requestSignal;
        return new Promise<UsgsFetchResult>(() => undefined);
      }),
    };
    const { unmount } = renderHook(() =>
      useUsgsEarthquakes(
        adapter,
        true,
        DEFAULT_USGS_PUBLICATION_POLICY,
      ),
    );
    await waitFor(() => expect(signal).toBeDefined());
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
