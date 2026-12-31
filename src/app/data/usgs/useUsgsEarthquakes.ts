import { useCallback, useEffect, useRef, useState } from "react";

import type { PulseEvent } from "../../events/event";
import {
  DEFAULT_USGS_PUBLICATION_POLICY,
  filterEligibleUsgsEvents,
  type UsgsPublicationPolicy,
} from "./publicationPolicy";
import type {
  UsgsAdapterError,
  UsgsFetchResult,
} from "./usgsAdapter";

export type UsgsAdapterLike = {
  fetch: (options?: { signal?: AbortSignal }) => Promise<UsgsFetchResult>;
};

export type UsgsLiveStatus =
  | "idle"
  | "loading"
  | "ready"
  | "empty"
  | "rights-pending"
  | "error"
  | "stale";

export type UsgsLiveState = {
  status: UsgsLiveStatus;
  loadedCount: number;
  eligibleEvents: readonly PulseEvent[];
  lastSuccessfulRetrievedAt?: string;
  lastSuccessfulLoadedCount?: number;
  lastSuccessfulEligibleCount?: number;
  cacheStatus?: UsgsFetchResult["cacheStatus"];
  errorCode?: UsgsAdapterError["code"];
  errorMessage?: string;
};

const INITIAL_STATE: UsgsLiveState = {
  status: "idle",
  loadedCount: 0,
  eligibleEvents: [],
};

function errorCode(error: unknown): UsgsAdapterError["code"] | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code as UsgsAdapterError["code"];
  }
  return undefined;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Live USGS request failed.";
}

export function useUsgsEarthquakes(
  adapter: UsgsAdapterLike,
  enabled: boolean,
  policy: UsgsPublicationPolicy = DEFAULT_USGS_PUBLICATION_POLICY,
) {
  const [state, setState] = useState<UsgsLiveState>(INITIAL_STATE);
  const requestSequenceRef = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);
  const lastSuccessRef = useRef<{
    loadedCount: number;
    eligibleCount: number;
    retrievedAt: string;
  } | null>(null);

  const runRequest = useCallback(
    async () => {
      const requestSequence = ++requestSequenceRef.current;
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;
      setState((current) => ({
        ...current,
        status: "loading",
        errorCode: undefined,
        errorMessage: undefined,
      }));

      try {
        const result = await adapter.fetch({ signal: controller.signal });
        if (
          requestSequence !== requestSequenceRef.current ||
          controller.signal.aborted
        ) {
          return;
        }
        const eligibleEvents = filterEligibleUsgsEvents(result.events, policy);
        const nextStatus =
          result.events.length === 0
            ? "empty"
            : eligibleEvents.length === 0
              ? "rights-pending"
              : "ready";
        lastSuccessRef.current = {
          loadedCount: result.events.length,
          eligibleCount: eligibleEvents.length,
          retrievedAt: result.fetchedAt,
        };
        setState({
          status: nextStatus,
          loadedCount: result.events.length,
          eligibleEvents,
          lastSuccessfulRetrievedAt: result.fetchedAt,
          lastSuccessfulLoadedCount: result.events.length,
          lastSuccessfulEligibleCount: eligibleEvents.length,
          cacheStatus: result.cacheStatus,
        });
      } catch (error) {
        if (
          requestSequence !== requestSequenceRef.current ||
          controller.signal.aborted
        ) {
          return;
        }
        const lastSuccess = lastSuccessRef.current;
        setState((current) => ({
          status: lastSuccess ? "stale" : "error",
          loadedCount: lastSuccess?.loadedCount ?? 0,
          eligibleEvents: current.eligibleEvents,
          lastSuccessfulRetrievedAt: lastSuccess?.retrievedAt,
          lastSuccessfulLoadedCount: lastSuccess?.loadedCount,
          lastSuccessfulEligibleCount: lastSuccess?.eligibleCount,
          errorCode: errorCode(error),
          errorMessage: errorMessage(error),
        }));
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    },
    [adapter, policy],
  );

  useEffect(() => {
    if (!enabled) {
      ++requestSequenceRef.current;
      activeControllerRef.current?.abort();
      setState(INITIAL_STATE);
      return;
    }
    void runRequest();
    return () => {
      ++requestSequenceRef.current;
      activeControllerRef.current?.abort();
    };
  }, [enabled, runRequest]);

  const refresh = useCallback(() => {
    if (!enabled) {
      return;
    }
    void runRequest();
  }, [enabled, runRequest]);

  return { ...state, refresh };
}
