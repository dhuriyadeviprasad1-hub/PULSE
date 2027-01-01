import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  GlobeView,
  type GlobeViewpoint,
  type RestoreRequest,
} from "./globe/GlobeView";
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_LABELS,
  type EventCategory,
  type PulseEvent,
} from "./events/event";
import { PULSE_EVENT_FIXTURES } from "./events/fixtures";
import { createUsgsAdapter } from "./data/usgs/usgsAdapter";
import {
  DEFAULT_USGS_PUBLICATION_POLICY,
  type UsgsPublicationPolicy,
} from "./data/usgs/publicationPolicy";
import {
  useUsgsEarthquakes,
  type UsgsAdapterLike,
  type UsgsLiveState,
} from "./data/usgs/useUsgsEarthquakes";

type SelectionSnapshot = {
  view: GlobeViewpoint;
  categories: Set<EventCategory>;
  liveUsgsEnabled: boolean;
};

type AppProps = {
  fixtureEvents?: readonly PulseEvent[];
  enableLiveUsgs?: boolean;
  usgsAdapter?: UsgsAdapterLike;
  publicationPolicy?: UsgsPublicationPolicy;
};

const INITIAL_VIEW: GlobeViewpoint = { lat: 14, lng: 8, altitude: 2.15 };
const DEFAULT_USGS_ADAPTER = createUsgsAdapter();

function liveStatusText(state: UsgsLiveState) {
  const retrieved = state.lastSuccessfulRetrievedAt
    ? new Date(state.lastSuccessfulRetrievedAt).toLocaleString()
    : undefined;
  switch (state.status) {
    case "loading":
      return "Loading live USGS earthquakes…";
    case "ready":
      return `Live USGS earthquakes available: ${state.eligibleEvents.length} eligible records.`;
    case "empty":
      return "Live USGS feed returned no earthquakes.";
    case "rights-pending":
      return `Live USGS records loaded (${state.loadedCount}); public display is pending contributor-rights review. No live records are shown.`;
    case "error":
      return `Live USGS request failed${state.errorCode ? ` (${state.errorCode})` : ""}.`;
    case "stale":
      return `Live USGS data is stale. Last successful retrieval${retrieved ? `: ${retrieved}` : " unavailable"}. ${
        state.lastSuccessfulEligibleCount === 0
          ? "Public display remains pending contributor-rights review."
          : `${state.lastSuccessfulEligibleCount ?? 0} eligible records are retained.`
      }`;
    case "idle":
    default:
      return "Live USGS layer off.";
  }
}

type LiveUsgsPanelProps = {
  enabled: boolean;
  integrationEnabled: boolean;
  onRefresh: () => void;
  onToggle: () => void;
  state: UsgsLiveState;
};

function LiveUsgsPanel({
  enabled,
  integrationEnabled,
  onRefresh,
  onToggle,
  state,
}: LiveUsgsPanelProps) {
  const canEnable = state.eligibleEvents.length > 0;
  return (
    <div className="live-usgs-panel">
      <label className="live-usgs-toggle">
        <input
          checked={enabled}
          disabled={!canEnable}
          onChange={onToggle}
          type="checkbox"
        />
        <span>Live USGS earthquakes</span>
      </label>
      <p className="live-usgs-status" role="status">
        {liveStatusText(state)}
      </p>
      {state.status === "rights-pending" && (
        <p className="live-usgs-rights">
          ComCat records may include third-party contributor data. USGS
          public-domain guidance does not establish blanket rights for every
          record. Public display remains blocked until contributor rights are
          explicitly reviewed and approved.
        </p>
      )}
      <button
        className="live-usgs-refresh"
        disabled={state.status === "loading" || !integrationEnabled}
        onClick={onRefresh}
        type="button"
      >
        Refresh live USGS
      </button>
    </div>
  );
}

function createDevLongListFixtures(): readonly PulseEvent[] {
  const generated = Array.from({ length: 13 }, (_, index) => {
    const number = index + 7;
    const category = EVENT_CATEGORIES[index % EVENT_CATEGORIES.length];
    return {
      id: `layout-placeholder-${number}`,
      category,
      title: `Layout placeholder ${String(number).padStart(2, "0")}`,
      summary: "Test-only long-list fixture.",
      locationName: "Test location",
      latitude: -55 + ((index * 11) % 110),
      longitude: -160 + ((index * 29) % 320),
      occurredAt: `2026-12-${String(20 - (index % 20)).padStart(2, "0")}T00:00:00.000Z`,
      sourceName: "Local fixture",
    } satisfies PulseEvent;
  });
  return [...PULSE_EVENT_FIXTURES, ...generated];
}

function getDevInitialVisibleCategories(): Set<EventCategory> {
  if (!import.meta.env.DEV) {
    return new Set(EVENT_CATEGORIES);
  }
  const disabled = new URLSearchParams(window.location.search).get("off");
  return new Set(
    EVENT_CATEGORIES.filter((category) => category !== disabled),
  );
}

function getDevInitialSelectedEventId(): string | null {
  if (!import.meta.env.DEV) {
    return null;
  }

  return new URLSearchParams(window.location.search).get("selected");
}

function getDevSunUtc(): string | undefined {
  if (!import.meta.env.DEV) {
    return undefined;
  }
  return new URLSearchParams(window.location.search).get("sunUtc") ?? undefined;
}

export function App({
  fixtureEvents = PULSE_EVENT_FIXTURES,
  enableLiveUsgs = false,
  usgsAdapter = DEFAULT_USGS_ADAPTER,
  publicationPolicy = DEFAULT_USGS_PUBLICATION_POLICY,
}: AppProps) {
  const [visibleCategories, setVisibleCategories] = useState(
    getDevInitialVisibleCategories,
  );
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    getDevInitialSelectedEventId,
  );
  const [restoreRequest, setRestoreRequest] = useState<RestoreRequest | null>(
    null,
  );
  const [liveUsgsEnabled, setLiveUsgsEnabled] = useState(false);
  const selectionSnapshotRef = useRef<SelectionSnapshot | null>(null);
  const currentViewRef = useRef(INITIAL_VIEW);
  const restoreIdRef = useRef(0);
  const eventListRef = useRef<HTMLDivElement>(null);
  const eventRowRefs = useRef(new Map<string, HTMLLIElement>());
  const onViewChange = useCallback((view: GlobeViewpoint) => {
    currentViewRef.current = view;
  }, []);
  const liveUsgs = useUsgsEarthquakes(
    usgsAdapter,
    enableLiveUsgs,
    publicationPolicy,
  );
  const effectiveFixtureEvents =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).has("longList")
      ? createDevLongListFixtures()
      : fixtureEvents;

  const visibleEvents = useMemo(() => {
    const fixtures = effectiveFixtureEvents.filter((event) =>
      visibleCategories.has(event.category),
    );
    const live =
      liveUsgsEnabled && visibleCategories.has("earthquake")
        ? liveUsgs.eligibleEvents
        : [];
    return [...fixtures, ...live];
  }, [
    effectiveFixtureEvents,
    liveUsgs.eligibleEvents,
    liveUsgsEnabled,
    visibleCategories,
  ]);
  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        EVENT_CATEGORIES.map((category) => [
          category,
          visibleEvents.filter((event) => event.category === category).length,
        ]),
      ) as Record<EventCategory, number>,
    [visibleEvents],
  );
  const selectedEvent =
    effectiveFixtureEvents.find((event) => event.id === selectedEventId) ??
    liveUsgs.eligibleEvents.find((event) => event.id === selectedEventId) ??
    null;

  const selectEvent = (eventId: string) => {
    if (eventId === selectedEventId) {
      return;
    }
    if (!selectionSnapshotRef.current) {
      selectionSnapshotRef.current = {
        view: { ...currentViewRef.current },
        categories: new Set(visibleCategories),
        liveUsgsEnabled,
      };
    }
    setSelectedEventId(eventId);
  };

  const toggleCategory = (category: EventCategory) => {
    const nextCategories = new Set(visibleCategories);
    if (nextCategories.has(category)) {
      nextCategories.delete(category);
    } else {
      nextCategories.add(category);
    }
    setVisibleCategories(nextCategories);

    if (selectedEvent && !nextCategories.has(selectedEvent.category)) {
      setSelectedEventId(null);
      selectionSnapshotRef.current = null;
    }
  };

  const toggleLiveUsgs = () => {
    const next = !liveUsgsEnabled;
    setLiveUsgsEnabled(next);
    if (
      !next &&
      selectedEvent?.sourceName === "U.S. Geological Survey"
    ) {
      setSelectedEventId(null);
      selectionSnapshotRef.current = null;
    }
  };

  const closeDetails = () => {
    const snapshot = selectionSnapshotRef.current;
    if (snapshot) {
      setVisibleCategories(new Set(snapshot.categories));
      setRestoreRequest({
        id: ++restoreIdRef.current,
        view: snapshot.view,
      });
      setLiveUsgsEnabled(snapshot.liveUsgsEnabled);
    }
    selectionSnapshotRef.current = null;
    setSelectedEventId(null);
  };

  const completeRestore = useCallback((requestId: number) => {
    setRestoreRequest((current) =>
      current?.id === requestId ? null : current,
    );
  }, []);

  useEffect(() => {
    if (
      selectedEventId &&
      !visibleEvents.some((event) => event.id === selectedEventId)
    ) {
      setSelectedEventId(null);
      selectionSnapshotRef.current = null;
    }
  }, [selectedEventId, visibleEvents]);

  useEffect(() => {
    if (!selectedEventId) {
      return;
    }
    const list = eventListRef.current;
    const row = eventRowRefs.current.get(selectedEventId);
    if (!list || !row) {
      return;
    }
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const rowTop = rowRect.top - listRect.top + list.scrollTop;
    if (typeof list.scrollTo === "function") {
      list.scrollTo({
        top: rowTop - (list.clientHeight - rowRect.height) / 2,
        behavior: "auto",
      });
    }
  }, [selectedEventId, visibleEvents]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="PULSE, The world never stops.">
          <h1 className="brand-name">PULSE</h1>
          <p className="brand-tagline">The world never stops.</p>
        </div>
        <p className="fixture-banner" role="status">
          Fixture data, not live
        </p>
      </header>

      <main className="observatory-grid" aria-label="PULSE Observatory">
        <h2 className="visually-hidden" id="overview-title">
          PULSE Observatory
        </h2>
        <aside className="left-column" aria-label="Observatory layers">
          <section className="layer-controls" aria-labelledby="layers-title">
            <h2 id="layers-title">Layers</h2>
            <div className="layer-options">
              {EVENT_CATEGORIES.map((category) => {
                const enabled = visibleCategories.has(category);
                return (
                  <label
                    className="layer-option"
                    data-enabled={enabled}
                    key={category}
                  >
                    <input
                      aria-label={EVENT_CATEGORY_LABELS[category]}
                      checked={enabled}
                      onChange={() => toggleCategory(category)}
                      type="checkbox"
                    />
                    <span
                      aria-hidden="true"
                      className={`layer-symbol layer-symbol-${category}`}
                    />
                    <span className="layer-name">
                      {EVENT_CATEGORY_LABELS[category]}
                    </span>
                    <span className="layer-count">
                      {enabled ? categoryCounts[category] : "Off"}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
          <LiveUsgsPanel
            enabled={liveUsgsEnabled}
            integrationEnabled={enableLiveUsgs}
            onRefresh={liveUsgs.refresh}
            onToggle={toggleLiveUsgs}
            state={liveUsgs}
          />
        </aside>

        <div className="globe-column">
          <GlobeView
            events={visibleEvents}
            fixedUtcTimestamp={getDevSunUtc()}
            onSelectEvent={selectEvent}
            onViewChange={onViewChange}
            onRestoreComplete={completeRestore}
            restoreRequest={restoreRequest}
            selectedEventId={selectedEventId}
          />
        </div>

        <aside className="event-sidebar" aria-label="Event exploration">
          <section className="event-list" aria-labelledby="event-list-title">
            <div className="panel-heading">
              <h2 id="event-list-title">Events</h2>
              <span>{visibleEvents.length}</span>
            </div>
            {visibleEvents.length === 0 ? (
              <p className="empty-list" role="status">
                No events match the enabled layers.
              </p>
            ) : (
              <div className="event-list-scroll" ref={eventListRef}>
                <ul>
                  {visibleEvents.map((event) => (
                    <li
                      key={event.id}
                      ref={(node) => {
                        if (node) {
                          eventRowRefs.current.set(event.id, node);
                        } else {
                          eventRowRefs.current.delete(event.id);
                        }
                      }}
                    >
                      <button
                        aria-pressed={event.id === selectedEventId}
                        className="event-list-item"
                        onClick={() => selectEvent(event.id)}
                        type="button"
                      >
                        <span className="event-item-title">{event.title}</span>
                        <span className="event-item-meta">
                          {EVENT_CATEGORY_LABELS[event.category]} ·{" "}
                          {event.sourceName ?? "Local fixture"} ·{" "}
                          {event.locationName ?? "Location unavailable"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section
            className="event-details"
            aria-labelledby="event-details-title"
          >
            <div className="panel-heading">
              <h2 id="event-details-title">Event details</h2>
              {selectedEvent && (
                <button
                  className="text-button"
                  onClick={closeDetails}
                  type="button"
                >
                  Close details
                </button>
              )}
            </div>
            {selectedEvent ? (
              <div className="details-content">
                <span className="category-label">
                  {EVENT_CATEGORY_LABELS[selectedEvent.category]}
                </span>
                <h3>{selectedEvent.title}</h3>
                <p>{selectedEvent.summary}</p>
                <dl>
                  <div>
                    <dt>Location</dt>
                    <dd>{selectedEvent.locationName}</dd>
                  </div>
                  <div>
                    <dt>Fixture time</dt>
                    <dd>
                      <time dateTime={selectedEvent.occurredAt}>
                        {new Date(selectedEvent.occurredAt).toLocaleString()}
                      </time>
                    </dd>
                  </div>
                  <div>
                    <dt>Source</dt>
                    <dd>
                      {selectedEvent.sourceUrl ? (
                        <a
                          href={selectedEvent.sourceUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {selectedEvent.sourceName ?? "Original source"}
                        </a>
                      ) : (
                        selectedEvent.sourceName ?? "Local PULSE fixture"
                      )}
                    </dd>
                  </div>
                  {selectedEvent.sourceNetwork && (
                    <div>
                      <dt>Network</dt>
                      <dd>{selectedEvent.sourceNetwork}</dd>
                    </div>
                  )}
                  {selectedEvent.sourceStatus && (
                    <div>
                      <dt>Source status</dt>
                      <dd>{selectedEvent.sourceStatus}</dd>
                    </div>
                  )}
                  {selectedEvent.sourceType && (
                    <div>
                      <dt>Source type</dt>
                      <dd>{selectedEvent.sourceType}</dd>
                    </div>
                  )}
                  {selectedEvent.sourceId && (
                    <div>
                      <dt>Source ID</dt>
                      <dd>{selectedEvent.sourceId}</dd>
                    </div>
                  )}
                  {selectedEvent.magnitude !== undefined && (
                    <div>
                      <dt>Magnitude</dt>
                      <dd>
                        {selectedEvent.magnitude}
                        {selectedEvent.magnitudeType
                          ? ` ${selectedEvent.magnitudeType}`
                          : ""}
                      </dd>
                    </div>
                  )}
                  {selectedEvent.depthKm !== undefined && (
                    <div>
                      <dt>Depth</dt>
                      <dd>{selectedEvent.depthKm} km</dd>
                    </div>
                  )}
                  {selectedEvent.sourceContributors &&
                    selectedEvent.sourceContributors.length > 0 && (
                      <div>
                        <dt>Contributors</dt>
                        <dd>
                          {selectedEvent.sourceContributors.join(", ")}
                        </dd>
                      </div>
                    )}
                  {selectedEvent.updatedAt && (
                    <div>
                      <dt>Source updated</dt>
                      <dd>
                        <time dateTime={selectedEvent.updatedAt}>
                          {new Date(selectedEvent.updatedAt).toLocaleString()}
                        </time>
                      </dd>
                    </div>
                  )}
                  {selectedEvent.fetchedAt && (
                    <div>
                      <dt>Retrieved</dt>
                      <dd>
                        <time dateTime={selectedEvent.fetchedAt}>
                          {new Date(selectedEvent.fetchedAt).toLocaleString()}
                        </time>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ) : (
              <p className="empty-details">
                Select an event from the list or globe to inspect its fixture
                details.
              </p>
            )}
          </section>
        </aside>
      </main>

      <footer className="footer">
        <span>Imagery: NASA Earth Observatory</span>
        <span>Information discovery, not emergency guidance.</span>
      </footer>
    </div>
  );
}
