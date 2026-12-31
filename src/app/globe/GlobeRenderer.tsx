import { useCallback, useEffect, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import earthTextureUrl from "./earth-texture.svg?url";

const INITIAL_VIEW = { lat: 14, lng: 8, altitude: 2.15 };
const GLOBE_MIN_DISTANCE = 2.2;
const GLOBE_MAX_DISTANCE = 5;

type ViewportSize = {
  width: number;
  height: number;
};

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

export default function GlobeRenderer() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const canvasCleanupRef = useRef<(() => void) | null>(null);
  const [viewportSize, setViewportSize] = useState<ViewportSize>({
    width: 0,
    height: 0,
  });
  const [globeReady, setGlobeReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) {
      return;
    }

    const updateSize = (width: number, height: number) => {
      setViewportSize({
        width: Math.round(width),
        height: Math.round(height),
      });
    };

    const initialBounds = element.getBoundingClientRect();
    updateSize(initialBounds.width, initialBounds.height);

    if (typeof ResizeObserver === "undefined") {
      const updateFromWindow = () => {
        const bounds = element.getBoundingClientRect();
        updateSize(bounds.width, bounds.height);
      };
      window.addEventListener("resize", updateFromWindow);
      return () => window.removeEventListener("resize", updateFromWindow);
    }

    const observer = new ResizeObserver(([entry]) => {
      if (entry) {
        updateSize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      canvasCleanupRef.current?.();
    },
    [],
  );

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) {
      return;
    }

    const controls = globe.controls();
    const globeRadius = globe.getGlobeRadius();
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.autoRotate = false;
    controls.minDistance = globeRadius * GLOBE_MIN_DISTANCE;
    controls.maxDistance = globeRadius * GLOBE_MAX_DISTANCE;
    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    globe.pointOfView(INITIAL_VIEW, 0);

    canvasCleanupRef.current?.();
    const canvas = viewportRef.current?.querySelector("canvas");
    if (!canvas) {
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => setContextLost(false);

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    canvasCleanupRef.current = () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener(
        "webglcontextrestored",
        handleContextRestored,
      );
    };
    setGlobeReady(true);
  }, []);

  const resetView = () => {
    globeRef.current?.pointOfView(INITIAL_VIEW, reducedMotion ? 0 : 550);
  };

  const retryRenderer = () => {
    setContextLost(false);
    setRenderKey((key) => key + 1);
  };

  return (
    <div className="globe-renderer">
      <div className="globe-renderer-toolbar">
        <span className="globe-label">EARTH · NEUTRAL VIEW</span>
        <button
          className="globe-button"
          disabled={!globeReady || contextLost}
          onClick={resetView}
          type="button"
        >
          Reset view
        </button>
      </div>
      <div className="globe-canvas-frame" ref={viewportRef}>
        {viewportSize.width > 0 && viewportSize.height > 0 && (
          <Globe
            key={renderKey}
            ref={globeRef}
            width={viewportSize.width}
            height={viewportSize.height}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl={earthTextureUrl}
            showAtmosphere
            atmosphereColor="#62bdd2"
            atmosphereAltitude={0.12}
            animateIn={!reducedMotion}
            onGlobeReady={handleGlobeReady}
          />
        )}
        {viewportSize.width === 0 && (
          <p className="globe-loading" role="status">
            Preparing the globe…
          </p>
        )}
        {contextLost && (
          <div className="globe-context-fallback" role="alert">
            <p className="globe-fallback-title">Globe temporarily unavailable</p>
            <p>
              The graphics context was interrupted. The globe will recover if
              the browser restores it.
            </p>
            <button
              className="globe-button"
              onClick={retryRenderer}
              type="button"
            >
              Retry globe
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
