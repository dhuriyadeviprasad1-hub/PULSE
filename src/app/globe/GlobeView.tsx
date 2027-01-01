import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
  type ReactNode,
} from "react";
import type { PulseEvent } from "../events/event";
import { EVENT_CATEGORY_LABELS } from "../events/event";
import { EventRow } from "../events/EventRow";
import {
  filterEvents,
  sortEvents,
} from "../events/eventPresentation";
import {
  positionChooser,
  type ChooserBounds,
} from "./chooserPosition";
import type { ScreenPoint } from "./picking";

export type GlobeViewpoint = {
  lat: number;
  lng: number;
  altitude: number;
};

export type RestoreRequest = {
  id: number;
  view: GlobeViewpoint;
};

export type AmbiguousPickRequest = {
  eventIds: string[];
  anchor: ScreenPoint;
};

const GlobeRenderer = lazy(() => import("./GlobeRenderer"));

type GlobeViewProps = {
  events: readonly PulseEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onViewChange: (view: GlobeViewpoint) => void;
  onRestoreComplete: (requestId: number) => void;
  restoreRequest: RestoreRequest | null;
  fixedUtcTimestamp?: string | number | Date;
};

type GlobeFailureProps = {
  message: string;
  onRetry: () => void;
};

function GlobeFailure({ message, onRetry }: GlobeFailureProps) {
  return (
    <div
      className="globe-fallback"
      role="alert"
      aria-label="Globe unavailable"
    >
      <p className="globe-fallback-title">The globe is unavailable</p>
      <p>{message}</p>
      <button className="globe-button" onClick={onRetry} type="button">
        Retry globe
      </button>
      <p className="globe-fallback-note">
        The event list remains available alongside the globe.
      </p>
    </div>
  );
}

type GlobeLoadBoundaryProps = {
  children: ReactNode;
};

type GlobeLoadBoundaryState = {
  hasError: boolean;
};

class GlobeLoadBoundary extends Component<
  GlobeLoadBoundaryProps,
  GlobeLoadBoundaryState
> {
  state: GlobeLoadBoundaryState = { hasError: false };

  static getDerivedStateFromError(): GlobeLoadBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("PULSE globe failed to load.", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <GlobeFailure
          message="The 3D globe could not be loaded. Check your connection and try again."
          onRetry={() => window.location.reload()}
        />
      );
    }

    return this.props.children;
  }
}

type Availability = "checking" | "available" | "unavailable";

function supportsWebGL2() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    const loseContext = context?.getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

type MarkerChooserProps = {
  events: readonly PulseEvent[];
  anchor: ScreenPoint;
  boundsRef: RefObject<HTMLDivElement | null>;
  selectedEventId: string | null;
  onChoose: (eventId: string) => void;
  onDismiss: () => void;
};

type ChooserPosition = ScreenPoint & {
  width: number;
  maxHeight: number;
};

function MarkerChooser({
  events,
  anchor,
  boundsRef,
  selectedEventId,
  onChoose,
  onDismiss,
}: MarkerChooserProps) {
  const chooserRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState<ChooserPosition | null>(null);
  const filteredEvents = useMemo(
    () => sortEvents(filterEvents(events, query), "significant"),
    [events, query],
  );

  useLayoutEffect(() => {
    const updatePosition = () => {
      const boundsElement = boundsRef.current;
      const chooser = chooserRef.current;
      if (!boundsElement || !chooser) {
        return;
      }

      const rect = boundsElement.getBoundingClientRect();
      const bounds: ChooserBounds = {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      };
      const width = Math.max(180, Math.min(300, rect.width - 16));
      const maxHeight = Math.max(120, Math.min(320, rect.height - 16));
      const chooserRect = chooser.getBoundingClientRect();
      const estimatedHeight =
        72 + filteredEvents.length * 48 + (events.length > 6 ? 44 : 0);
      const height = Math.min(
        maxHeight,
        chooserRect.height || estimatedHeight,
      );
      const coordinates = positionChooser(
        anchor,
        { width, height },
        bounds,
      );
      const nextPosition = { ...coordinates, width, maxHeight };
      setPosition((current) =>
        current?.x === nextPosition.x &&
        current.y === nextPosition.y &&
        current.width === nextPosition.width &&
        current.maxHeight === nextPosition.maxHeight
          ? current
          : nextPosition,
      );
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [
    anchor.x,
    anchor.y,
    boundsRef,
    events.length,
    filteredEvents.length,
  ]);

  useEffect(() => {
    if (events.length > 6) {
      searchRef.current?.focus();
    } else {
      chooserRef.current
        ?.querySelector<HTMLButtonElement>("[data-chooser-event]")
        ?.focus();
    }
  }, [events.length]);

  useEffect(() => {
    const dismissOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !chooserRef.current?.contains(event.target)
      ) {
        onDismiss();
      }
    };
    const dismissOnGlobeZoom = (event: WheelEvent) => {
      if (
        event.target instanceof Node &&
        !chooserRef.current?.contains(event.target)
      ) {
        onDismiss();
      }
    };
    const dismissOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismiss();
      }
    };

    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("wheel", dismissOnGlobeZoom, {
      capture: true,
      passive: true,
    });
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("wheel", dismissOnGlobeZoom, true);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [onDismiss]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }
    const eventButtons = Array.from(
      chooserRef.current?.querySelectorAll<HTMLButtonElement>(
        "[data-chooser-event]",
      ) ?? [],
    );
    if (eventButtons.length === 0) {
      return;
    }

    const activeElement = document.activeElement;
    const currentIndex =
      activeElement instanceof HTMLButtonElement
        ? eventButtons.indexOf(activeElement)
        : -1;
    if (
      currentIndex === -1 &&
      activeElement !== searchRef.current
    ) {
      return;
    }
    event.preventDefault();
    const nextIndex =
      event.key === "ArrowDown"
        ? (currentIndex + 1) % eventButtons.length
        : (currentIndex <= 0 ? eventButtons.length : currentIndex) - 1;
    eventButtons[nextIndex]?.focus();
  };

  const categories = Array.from(
    new Set(events.map((event) => EVENT_CATEGORY_LABELS[event.category])),
  );

  return (
    <section
      aria-labelledby="marker-chooser-title"
      className="marker-chooser"
      onKeyDown={handleKeyDown}
      ref={chooserRef}
      role="dialog"
      style={{
        left: position?.x ?? anchor.x,
        maxHeight: position?.maxHeight,
        visibility: position ? "visible" : "hidden",
        width: position?.width,
        top: position?.y ?? anchor.y,
      }}
    >
        <div className="panel-heading">
          <h3 id="marker-chooser-title">Overlapping events</h3>
          <button
            aria-label="Dismiss event chooser"
            className="text-button"
            onClick={onDismiss}
            type="button"
          >
            Close
          </button>
        </div>
        <p aria-live="polite" className="chooser-count">
          {query.trim()
            ? `Showing ${filteredEvents.length} of ${events.length} events`
            : `${events.length} events`}
          {categories.length > 1 && (
            <span className="chooser-categories">
              {categories.join(" · ")}
            </span>
          )}
        </p>
        {events.length > 6 && (
          <label className="chooser-search">
            <span className="visually-hidden">
              Search overlapping events
            </span>
            <input
              aria-label="Search overlapping events"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search this group"
              ref={searchRef}
              type="search"
              value={query}
            />
          </label>
        )}
        {filteredEvents.length > 0 ? (
          <ul>
            {filteredEvents.map((event) => (
              <li key={event.id}>
                <EventRow
                  className="chooser-event-row"
                  data-chooser-event
                  event={event}
                  onSelect={onChoose}
                  selected={event.id === selectedEventId}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="chooser-empty">No overlapping events match.</p>
        )}
    </section>
  );
}

export function GlobeView({
  events,
  selectedEventId,
  onSelectEvent,
  onViewChange,
  onRestoreComplete,
  restoreRequest,
  fixedUtcTimestamp,
}: GlobeViewProps) {
  const [availability, setAvailability] =
    useState<Availability>("checking");
  const [chooserRequest, setChooserRequest] = useState<AmbiguousPickRequest | null>(
    null,
  );
  const stageRef = useRef<HTMLDivElement>(null);
  const focusReturnRef = useRef<HTMLElement | null>(null);
  const hadChooserRef = useRef(false);

  useEffect(() => {
    setAvailability(supportsWebGL2() ? "available" : "unavailable");
  }, []);

  useEffect(() => {
    setChooserRequest(null);
  }, [events]);

  useEffect(() => {
    if (chooserRequest) {
      hadChooserRef.current = true;
      return;
    }
    if (!hadChooserRef.current) {
      return;
    }
    const returnTarget = focusReturnRef.current;
    if (returnTarget?.isConnected) {
      returnTarget.focus({ preventScroll: true });
    } else {
      stageRef.current?.focus({ preventScroll: true });
    }
    focusReturnRef.current = null;
    hadChooserRef.current = false;
  }, [chooserRequest]);

  const openChooser = useCallback((request: AmbiguousPickRequest) => {
    const activeElement = document.activeElement;
    focusReturnRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;
    setChooserRequest(request);
  }, []);

  const dismissChooser = useCallback(() => setChooserRequest(null), []);

  const retryWebGL = () => {
    setAvailability("checking");
    window.setTimeout(() => {
      setAvailability(supportsWebGL2() ? "available" : "unavailable");
    }, 0);
  };

  return (
    <section
      className="globe-view"
      aria-labelledby="globe-view-title"
      aria-describedby="globe-help"
    >
      <h3 className="visually-hidden" id="globe-view-title">
        Interactive Earth globe
      </h3>
      <div className="globe-toolbar">
        <details className="globe-help" id="globe-help">
          <summary>Interaction help</summary>
          <p>
            Drag to rotate. Scroll or pinch to zoom. Use the event list for
            keyboard access to every event.
          </p>
        </details>
      </div>
      <div className="globe-stage" ref={stageRef} tabIndex={-1}>
        {availability === "checking" && (
          <p className="globe-loading" role="status">
            Preparing the globe…
          </p>
        )}
        {availability === "unavailable" && (
          <GlobeFailure
            message="This device cannot display the interactive globe. Enable WebGL 2 if available, then try again."
            onRetry={retryWebGL}
          />
        )}
        {availability === "available" && (
          <GlobeLoadBoundary>
            <Suspense
              fallback={
                <p className="globe-loading" role="status">
                  Loading the globe…
                </p>
              }
            >
              <GlobeRenderer
                events={events}
                fixedUtcTimestamp={fixedUtcTimestamp}
                onAmbiguousPick={openChooser}
                onSelectEvent={onSelectEvent}
                onRestoreComplete={onRestoreComplete}
                onViewChange={onViewChange}
                restoreRequest={restoreRequest}
                selectedEventId={selectedEventId}
              />
            </Suspense>
          </GlobeLoadBoundary>
        )}
      </div>
      {chooserRequest && (
        <MarkerChooser
          anchor={chooserRequest.anchor}
          boundsRef={stageRef}
          events={chooserRequest.eventIds
            .map((eventId) => events.find((event) => event.id === eventId))
            .filter((event): event is PulseEvent => event !== undefined)}
          onDismiss={dismissChooser}
          onChoose={(eventId) => {
            onSelectEvent(eventId);
            dismissChooser();
          }}
          selectedEventId={selectedEventId}
        />
      )}
    </section>
  );
}
