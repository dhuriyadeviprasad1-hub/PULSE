import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const GlobeRenderer = lazy(() => import("./GlobeRenderer"));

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
        An accessible event list will be available in a later milestone.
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

export function GlobeView() {
  const [availability, setAvailability] =
    useState<Availability>("checking");

  useEffect(() => {
    setAvailability(supportsWebGL2() ? "available" : "unavailable");
  }, []);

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
        <p className="no-events" role="status">
          No events
        </p>
        <p className="globe-help" id="globe-help">
          Drag to rotate. Scroll or pinch to zoom.
        </p>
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
              <GlobeRenderer />
            </Suspense>
          </GlobeLoadBoundary>
        )}
      </div>
    </section>
  );
}
