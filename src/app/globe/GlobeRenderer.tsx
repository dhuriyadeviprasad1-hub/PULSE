import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_COLORS,
  type EventCategory,
  type PulseEvent,
} from "../events/event";
import earthTextureUrl from "./earth-nasa-september-2004.jpg?url";
import {
  PICKING_THRESHOLDS,
  PointerGestureTracker,
  isPointVisibleFromCamera,
  pickMarkerAt,
  type ProjectedMarker,
} from "./picking";
import type { GlobeViewpoint, RestoreRequest } from "./GlobeView";

const INITIAL_VIEW = { lat: 14, lng: 8, altitude: 2.15 };
const GLOBE_MIN_DISTANCE = 2.2;
const GLOBE_MAX_DISTANCE = 5;
const MARKER_ALTITUDE = 0.02;
const NO_PARTICLE_LABEL = () => "";
const CINEMATIC_ATMOSPHERE_COLOR = "#4db6ce";
const CINEMATIC_ATMOSPHERE_ALTITUDE = 0.09;
const CINEMATIC_SHININESS = 18;

type ViewportSize = {
  width: number;
  height: number;
};

type MarkerParticle = PulseEvent & {
  altitude: number;
};

type ParticleGroup = {
  category: EventCategory | "selected";
  color: string;
  size: number;
  points: MarkerParticle[];
};

type GlobeRendererProps = {
  events: readonly PulseEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onAmbiguousPick: (eventIds: string[]) => void;
  onViewChange: (view: GlobeViewpoint) => void;
  onRestoreComplete: (requestId: number) => void;
  restoreRequest: RestoreRequest | null;
};

type GlobeMaterial = {
  shininess: number;
  needsUpdate: boolean;
};

type SceneLike = {
  traverse(callback: (object: unknown) => void): void;
};

function findGlobeMaterial(scene: SceneLike): GlobeMaterial | undefined {
  let material: GlobeMaterial | undefined;
  scene.traverse((object) => {
    if (material) {
      return;
    }
    const candidate = object as {
      geometry?: { type?: string };
      material?: unknown;
    };
    const candidateMaterial = candidate.material as
      | Partial<GlobeMaterial>
      | undefined;
    if (
      candidate.geometry?.type === "SphereGeometry" &&
      typeof candidateMaterial?.shininess === "number"
    ) {
      material = candidateMaterial as GlobeMaterial;
    }
  });
  return material;
}

function hasValidCoordinates(
  event: PulseEvent,
): event is PulseEvent & { latitude: number; longitude: number } {
  return (
    Number.isFinite(event.latitude) &&
    Number.isFinite(event.longitude) &&
    event.latitude !== undefined &&
    event.longitude !== undefined &&
    event.latitude >= -90 &&
    event.latitude <= 90 &&
    event.longitude >= -180 &&
    event.longitude <= 180
  );
}

function projectVisibleMarkers(
  globe: GlobeMethods,
  events: readonly PulseEvent[],
): ProjectedMarker[] {
  const camera = globe.camera();

  return events.filter(hasValidCoordinates).map((event) => {
    const point = globe.getCoords(
      event.latitude,
      event.longitude,
      MARKER_ALTITUDE,
    );
    const screenPoint = globe.getScreenCoords(
      event.latitude,
      event.longitude,
      MARKER_ALTITUDE,
    );
    const cameraPosition = camera.position;

    return {
      eventId: event.id,
      title: event.title,
      x: screenPoint.x,
      y: screenPoint.y,
      visible: isPointVisibleFromCamera(
        point,
        cameraPosition,
        globe.getGlobeRadius(),
      ),
    };
  });
}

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

export default function GlobeRenderer({
  events,
  selectedEventId,
  onSelectEvent,
  onAmbiguousPick,
  onViewChange,
  onRestoreComplete,
  restoreRequest,
}: GlobeRendererProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const canvasCleanupRef = useRef<(() => void) | null>(null);
  const gestureTrackerRef = useRef<PointerGestureTracker | null>(null);
  const lastFocusedEventRef = useRef<string | null>(null);
  const [viewportSize, setViewportSize] = useState<ViewportSize>({
    width: 0,
    height: 0,
  });
  const [globeReady, setGlobeReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const reducedMotion = useReducedMotion();

  if (!gestureTrackerRef.current) {
    gestureTrackerRef.current = new PointerGestureTracker();
  }

  const markerEvents = useMemo(
    () => events.filter(hasValidCoordinates),
    [events],
  );
  const particleGroups = useMemo(() => {
    const groups: ParticleGroup[] = EVENT_CATEGORIES.flatMap((category) => {
      const points = markerEvents
        .filter(
          (event) =>
            event.category === category && event.id !== selectedEventId,
        )
        .map((event) => ({ ...event, altitude: MARKER_ALTITUDE }));

      return points.length > 0
        ? [
            {
              category,
              color: EVENT_CATEGORY_COLORS[category],
              size: 1.25,
              points,
            },
          ]
        : [];
    });

    const selectedEvent = markerEvents.find(
      (event) => event.id === selectedEventId,
    );
    if (selectedEvent) {
      groups.push({
        category: "selected",
        color: "#f6fbff",
        size: 2.3,
        points: [{ ...selectedEvent, altitude: MARKER_ALTITUDE }],
      });
    }

    return groups;
  }, [markerEvents, selectedEventId]);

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
    const material = findGlobeMaterial(
      globe.scene() as unknown as SceneLike,
    );
    if (material) {
      material.shininess = CINEMATIC_SHININESS;
      material.needsUpdate = true;
    }
    const directionalLight = globe
      .lights()
      .find((light) => light.type === "DirectionalLight");
    directionalLight?.position.set(-1, 0.8, 1);
    globe.pointOfView(INITIAL_VIEW, 0);
    onViewChange(globe.pointOfView());

    canvasCleanupRef.current?.();
    const canvas = viewportRef.current?.querySelector("canvas");
    if (!canvas) {
      return;
    }

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
      setGlobeReady(false);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      setGlobeReady(true);
      onViewChange(globe.pointOfView());
    };
    const handleControlsChange = () => {
      onViewChange(globe.pointOfView());
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    controls.addEventListener("change", handleControlsChange);
    canvasCleanupRef.current = () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener(
        "webglcontextrestored",
        handleContextRestored,
      );
      controls.removeEventListener("change", handleControlsChange);
    };
    setGlobeReady(true);
  }, [onViewChange]);

  useEffect(() => {
    if (!globeReady || !restoreRequest) {
      return;
    }
    lastFocusedEventRef.current = null;
    globeRef.current?.pointOfView(
      restoreRequest.view,
      reducedMotion ? 0 : 550,
    );
    onRestoreComplete(restoreRequest.id);
  }, [globeReady, onRestoreComplete, reducedMotion, restoreRequest]);

  useEffect(() => {
    if (!globeReady) {
      return;
    }
    if (!selectedEventId) {
      lastFocusedEventRef.current = null;
      return;
    }
    if (lastFocusedEventRef.current === selectedEventId) {
      return;
    }

    const event = events.find((candidate) => candidate.id === selectedEventId);
    if (!event || !hasValidCoordinates(event)) {
      return;
    }

    lastFocusedEventRef.current = selectedEventId;
    const globe = globeRef.current;
    if (!globe) {
      return;
    }
    globe.pointOfView(
      {
        lat: event.latitude,
        lng: event.longitude,
        altitude: globe.pointOfView().altitude,
      },
      reducedMotion ? 0 : 650,
    );
  }, [events, globeReady, reducedMotion, selectedEventId]);

  const resetView = () => {
    globeRef.current?.pointOfView(INITIAL_VIEW, reducedMotion ? 0 : 550);
  };

  const retryRenderer = () => {
    setContextLost(false);
    setGlobeReady(false);
    lastFocusedEventRef.current = null;
    setRenderKey((key) => key + 1);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button === 0) {
      gestureTrackerRef.current?.begin(
        event.pointerId,
        event.clientX,
        event.clientY,
      );
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    gestureTrackerRef.current?.move(
      event.pointerId,
      event.clientX,
      event.clientY,
    );
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const tap = gestureTrackerRef.current?.end(
      event.pointerId,
      event.clientX,
      event.clientY,
    );
    if (!tap || !globeReady || contextLost || !globeRef.current) {
      return;
    }

    const canvas = viewportRef.current?.querySelector("canvas");
    if (!canvas) {
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const projectedMarkers = projectVisibleMarkers(globeRef.current, events);
    const pick = pickMarkerAt(
      { x: tap.x - bounds.left, y: tap.y - bounds.top },
      projectedMarkers,
      PICKING_THRESHOLDS,
    );
    if (pick.type === "select") {
      onSelectEvent(pick.eventId);
    } else if (pick.type === "choose") {
      onAmbiguousPick(pick.candidates.map((candidate) => candidate.eventId));
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    gestureTrackerRef.current?.cancel(
      event.pointerId,
      event.clientX,
      event.clientY,
    );
  };

  return (
    <div className="globe-renderer">
      <div className="globe-renderer-toolbar">
      </div>
      <div
        className="globe-canvas-frame"
        onPointerCancelCapture={handlePointerCancel}
        onPointerDownCapture={handlePointerDown}
        onPointerMoveCapture={handlePointerMove}
        onPointerUpCapture={handlePointerUp}
        ref={viewportRef}
      >
        {viewportSize.width > 0 && viewportSize.height > 0 && (
          <Globe
            key={renderKey}
            ref={globeRef}
            width={viewportSize.width}
            height={viewportSize.height}
            backgroundColor="#05070b"
            globeImageUrl={earthTextureUrl}
            showAtmosphere
            atmosphereColor={CINEMATIC_ATMOSPHERE_COLOR}
            atmosphereAltitude={CINEMATIC_ATMOSPHERE_ALTITUDE}
            animateIn={!reducedMotion}
            onGlobeReady={handleGlobeReady}
            particlesData={particleGroups}
            particlesList="points"
            particleLat="latitude"
            particleLng="longitude"
            particleAltitude="altitude"
            particleLabel={NO_PARTICLE_LABEL}
            particlesColor="color"
            particlesSize="size"
            particlesSizeAttenuation={false}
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
      <button
        className="reset-view"
        disabled={!globeReady || contextLost}
        onClick={resetView}
        type="button"
      >
        Reset view
      </button>
    </div>
  );
}
