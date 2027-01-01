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
import { EventDetails } from "./events/EventDetails";
import { EventRow } from "./events/EventRow";
import earthquakesIcon from "../../SvgIcons/earthquakes.svg";
import {
  filterEvents,
  isLiveUsgsEvent,
  sortEvents,
  type EventSortMode,
} from "./events/eventPresentation";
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
  searchQuery: string;
  sortMode: EventSortMode;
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
      locationName:
        index === 0
          ? "Remote South Pacific fracture zone near the outer boundary of the extended seamount chain"
          : "Test location",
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
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<EventSortMode>("significant");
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
    const eventsById = new Map(fixtures.map((event) => [event.id, event]));
    live.forEach((event) => eventsById.set(event.id, event));
    return [...eventsById.values()];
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
  const filteredEvents = useMemo(
    () => filterEvents(visibleEvents, searchQuery),
    [searchQuery, visibleEvents],
  );
  const sortedEvents = useMemo(
    () => sortEvents(filteredEvents, sortMode),
    [filteredEvents, sortMode],
  );
  const selectedEvent =
    filteredEvents.find((event) => event.id === selectedEventId) ?? null;

  const selectEvent = (eventId: string) => {
    if (eventId === selectedEventId) {
      return;
    }
    if (!selectionSnapshotRef.current) {
      selectionSnapshotRef.current = {
        view: { ...currentViewRef.current },
        categories: new Set(visibleCategories),
        liveUsgsEnabled,
        searchQuery,
        sortMode,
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
      selectedEvent && isLiveUsgsEvent(selectedEvent)
    ) {
      setSelectedEventId(null);
      selectionSnapshotRef.current = null;
    }
  };

  const closeDetails = () => {
    const snapshot = selectionSnapshotRef.current;
    if (snapshot) {
      setVisibleCategories(new Set(snapshot.categories));
      setSearchQuery(snapshot.searchQuery);
      setSortMode(snapshot.sortMode);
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
      !filteredEvents.some((event) => event.id === selectedEventId)
    ) {
      setSelectedEventId(null);
      selectionSnapshotRef.current = null;
    }
  }, [filteredEvents, selectedEventId]);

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
  }, [selectedEventId, sortedEvents]);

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
                    {category === "earthquake" ? (
                      <img
                        alt=""
                        aria-hidden="true"
                        className="layer-earthquake-icon"
                        src={earthquakesIcon}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`layer-symbol layer-symbol-${category}`}
                      />
                    )}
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
            events={filteredEvents}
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
              <span>{sortedEvents.length}</span>
            </div>
            <div className="event-list-controls">
              <label className="event-search">
                <span className="visually-hidden">
                  Search events by place, event ID, or source
                </span>
                <input
                  aria-label="Search events by place, event ID, or source"
                  onChange={(event) => setSearchQuery(event.currentTarget.value)}
                  placeholder="Search events"
                  type="search"
                  value={searchQuery}
                />
              </label>
              <div aria-label="Sort events" className="event-sort" role="group">
                <button
                  aria-pressed={sortMode === "significant"}
                  onClick={() => setSortMode("significant")}
                  type="button"
                >
                  Significant
                </button>
                <button
                  aria-pressed={sortMode === "newest"}
                  onClick={() => setSortMode("newest")}
                  type="button"
                >
                  Newest
                </button>
              </div>
              <p
                aria-atomic="true"
                aria-live="polite"
                className="event-result-count"
                role="status"
              >
                Showing {sortedEvents.length}{" "}
                {sortedEvents.length === 1 ? "event" : "events"}
                {searchQuery.trim() &&
                  ` of ${visibleEvents.length} ${visibleEvents.length === 1 ? "event" : "events"}`}
              </p>
            </div>
            {sortedEvents.length === 0 ? (
              <p className="empty-list" role="status">
                {visibleEvents.length === 0
                  ? "No events match the enabled layers."
                  : "No events match your search."}
              </p>
            ) : (
              <div className="event-list-scroll" ref={eventListRef}>
                <ul>
                  {sortedEvents.map((event) => (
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
                      <EventRow
                        event={event}
                        onSelect={selectEvent}
                        selected={event.id === selectedEventId}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <EventDetails event={selectedEvent} onClose={closeDetails} />
        </aside>
      </main>

      <footer className="footer">
        <span>Imagery: NASA Earth Observatory</span>
        <span>Information discovery, not emergency guidance.</span>
      </footer>
    </div>
  );
}
