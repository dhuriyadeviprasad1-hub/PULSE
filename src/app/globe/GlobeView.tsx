import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PulseEvent } from "../events/event";

export type GlobeViewpoint = {
  lat: number;
  lng: number;
  altitude: number;
};

export type RestoreRequest = {
  id: number;
  view: GlobeViewpoint;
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
  onChoose: (eventId: string) => void;
  onDismiss: () => void;
};

function MarkerChooser({ events, onChoose, onDismiss }: MarkerChooserProps) {
  const firstOptionRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    firstOptionRef.current?.focus();
  }, []);

  return (
    <div
      className="marker-chooser-backdrop"
      onClick={onDismiss}
      role="presentation"
    >
      <section
        aria-labelledby="marker-chooser-title"
        aria-modal="true"
        className="marker-chooser"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onDismiss();
          } else if (event.key === "Tab") {
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                "button",
              ),
            );
            const firstButton = buttons[0];
            const lastButton = buttons.at(-1);
            if (
              event.shiftKey &&
              event.target === firstButton &&
              lastButton
            ) {
              event.preventDefault();
              lastButton.focus();
            } else if (
              !event.shiftKey &&
              event.target === lastButton &&
              firstButton
            ) {
              event.preventDefault();
              firstButton.focus();
            }
          }
        }}
        role="dialog"
      >
        <div className="panel-heading">
          <h4 id="marker-chooser-title">Choose an overlapping event</h4>
          <button
            aria-label="Dismiss event chooser"
            className="text-button"
            onClick={onDismiss}
            type="button"
          >
            Close
          </button>
        </div>
        <p>Several fixture events are close together. Choose one to continue.</p>
        <ul>
          {events.map((event, index) => (
            <li key={event.id}>
              <button
                className="chooser-option"
                onClick={() => onChoose(event.id)}
                ref={index === 0 ? firstOptionRef : undefined}
                type="button"
              >
                <span>{event.title}</span>
                <span>{event.locationName}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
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
  const [chooserEventIds, setChooserEventIds] = useState<string[] | null>(
    null,
  );

  useEffect(() => {
    setAvailability(supportsWebGL2() ? "available" : "unavailable");
  }, []);

  useEffect(() => {
    setChooserEventIds(null);
  }, [events]);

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
      <div className="globe-stage">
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
                onAmbiguousPick={setChooserEventIds}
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
      {chooserEventIds && (
        <MarkerChooser
          events={chooserEventIds
            .map((eventId) => events.find((event) => event.id === eventId))
            .filter((event): event is PulseEvent => event !== undefined)}
          onChoose={(eventId) => {
            onSelectEvent(eventId);
            setChooserEventIds(null);
          }}
          onDismiss={() => setChooserEventIds(null)}
        />
      )}
    </section>
  );
}
