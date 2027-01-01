import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";
import * as THREE from "three";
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
import type {
  AmbiguousPickRequest,
  GlobeViewpoint,
  RestoreRequest,
} from "./GlobeView";
import {
  calculateSunPosition,
  type SunDirection,
  type UtcTimestamp,
} from "./sunPosition";
import {
  applyHtmlMarkerVisibility,
  applySelectedMarkerClass,
} from "./markerVisibility";

const INITIAL_VIEW = { lat: 14, lng: 8, altitude: 2.15 };
const GLOBE_MIN_DISTANCE = 2.2;
const GLOBE_MAX_DISTANCE = 5;
const MARKER_ALTITUDE = 0.02;
const ATMOSPHERIC_RIM_COLOR = "#3b82c4";
const ATMOSPHERIC_RIM_RADIUS_SCALE = 1.025;
const ATMOSPHERIC_RIM_OPACITY = 0.35;
const CINEMATIC_SHININESS = 18;
const SUN_AMBIENT_INTENSITY = 0.3;
const SUN_DIRECTIONAL_INTENSITY = 1.12;
const SUN_REFRESH_INTERVAL_MS = 60_000;

type ViewportSize = {
  width: number;
  height: number;
};

type GlobeRendererProps = {
  events: readonly PulseEvent[];
  selectedEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onAmbiguousPick: (request: AmbiguousPickRequest) => void;
  onViewChange: (view: GlobeViewpoint) => void;
  onRestoreComplete: (requestId: number) => void;
  restoreRequest: RestoreRequest | null;
  fixedUtcTimestamp?: UtcTimestamp;
};

type GlobeMaterial = {
  shininess: number;
  needsUpdate: boolean;
};

type SceneLike = {
  add(object: THREE.Object3D): void;
  traverse(callback: (object: unknown) => void): void;
};

const ATMOSPHERIC_RIM_VERTEX_SHADER = `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main() {
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const ATMOSPHERIC_RIM_FRAGMENT_SHADER = `
uniform vec3 rimColor;
uniform float rimOpacity;

varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

void main() {
  vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
  float fresnel = pow(
    1.0 - abs(dot(normalize(vWorldNormal), viewDirection)),
    2.6
  );
  float alpha = fresnel * rimOpacity;
  gl_FragColor = vec4(rimColor, alpha);
  #include <colorspace_fragment>
}
`;

function createAtmosphericRim(globeRadius: number) {
  const geometry = new THREE.SphereGeometry(
    globeRadius * ATMOSPHERIC_RIM_RADIUS_SCALE,
    128,
    64,
  );
  const material = new THREE.ShaderMaterial({
    uniforms: {
      rimColor: {
        value: new THREE.Color(ATMOSPHERIC_RIM_COLOR),
      },
      rimOpacity: {
        value: ATMOSPHERIC_RIM_OPACITY,
      },
    },
    vertexShader: ATMOSPHERIC_RIM_VERTEX_SHADER,
    fragmentShader: ATMOSPHERIC_RIM_FRAGMENT_SHADER,
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    toneMapped: false,
  });
  const rim = new THREE.Mesh(geometry, material);
  rim.userData.pulseAtmosphericRim = true;
  rim.renderOrder = 2;
  rim.frustumCulled = false;
  return rim;
}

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

function applySunLighting(
  globe: GlobeMethods,
  direction: SunDirection,
) {
  const lights = globe.lights();
  const ambientLight = lights.find((light) => light.type === "AmbientLight");
  const directionalLight = lights.find(
    (light) => light.type === "DirectionalLight",
  );
  if (ambientLight && "intensity" in ambientLight) {
    ambientLight.intensity = SUN_AMBIENT_INTENSITY;
  }
  if (directionalLight && "intensity" in directionalLight) {
    directionalLight.intensity = SUN_DIRECTIONAL_INTENSITY;
  }
  directionalLight?.position.set(direction.x, direction.y, direction.z);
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

function isPulseEvent(value: object): value is PulseEvent {
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "category" in value &&
    typeof value.category === "string" &&
    EVENT_CATEGORIES.includes(value.category as EventCategory)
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

function visibleMarkerIds(
  globe: GlobeMethods,
  events: readonly PulseEvent[],
) {
  const camera = globe.camera();
  const globeRadius = globe.getGlobeRadius();
  return new Set(
    events
      .filter(hasValidCoordinates)
      .filter((event) =>
        isPointVisibleFromCamera(
          globe.getCoords(
            event.latitude,
            event.longitude,
            MARKER_ALTITUDE,
          ),
          camera.position,
          globeRadius,
        ),
      )
      .map((event) => event.id),
  );
}

function updateHtmlMarkerVisibility(
  globe: GlobeMethods,
  events: readonly PulseEvent[],
) {
  applyHtmlMarkerVisibility(
    globe.scene() as unknown as SceneLike,
    visibleMarkerIds(globe, events),
  );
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
  fixedUtcTimestamp,
}: GlobeRendererProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const canvasCleanupRef = useRef<(() => void) | null>(null);
  const gestureTrackerRef = useRef<PointerGestureTracker | null>(null);
  const lastFocusedEventRef = useRef<string | null>(null);
  const atmosphericRimRef = useRef<THREE.Mesh | null>(null);
  const [viewportSize, setViewportSize] = useState<ViewportSize>({
    width: 0,
    height: 0,
  });
  const [globeReady, setGlobeReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const [sunTimestamp, setSunTimestamp] = useState<UtcTimestamp>(
    () => fixedUtcTimestamp ?? Date.now(),
  );
  const reducedMotion = useReducedMotion();
  const sunDirectionRef = useRef<SunDirection>({ x: 0, y: 0, z: 1 });
  const sunDirection = useMemo(
    () => calculateSunPosition(sunTimestamp).direction,
    [sunTimestamp],
  );
  sunDirectionRef.current = sunDirection;

  if (!gestureTrackerRef.current) {
    gestureTrackerRef.current = new PointerGestureTracker();
  }

  const markerEvents = useMemo(
    () => events.filter(hasValidCoordinates),
    [events],
  );
  const markerEventsRef = useRef(markerEvents);
  const selectedEventIdRef = useRef(selectedEventId);
  markerEventsRef.current = markerEvents;
  selectedEventIdRef.current = selectedEventId;
  const createMarkerElement = useCallback((data: object) => {
    if (!isPulseEvent(data)) {
      throw new Error("Invalid PULSE marker data.");
    }
    const event = data;
    const element = document.createElement("div");
    element.className = `pulse-marker pulse-marker-category-${event.category}`;
    element.dataset.pulseMarkerId = event.id;
    element.dataset.pulseMarkerCategory = event.category;
    element.classList.toggle(
      "is-selected",
      event.id === selectedEventIdRef.current,
    );
    element.style.setProperty(
      "--marker-color",
      EVENT_CATEGORY_COLORS[event.category],
    );
    element.setAttribute("aria-hidden", "true");

    const shape = document.createElement("span");
    shape.className = "pulse-marker-shape";
    element.append(shape);
    return element;
  }, []);
  useEffect(() => {
    if (!globeReady || !globeRef.current) {
      return;
    }
    applySelectedMarkerClass(
      globeRef.current.scene() as unknown as SceneLike,
      selectedEventId,
    );
  }, [globeReady, markerEvents, selectedEventId]);

  useEffect(() => {
    if (!globeReady || !globeRef.current) {
      return;
    }
    updateHtmlMarkerVisibility(globeRef.current, markerEvents);
  }, [globeReady, markerEvents]);

  useEffect(() => {
    if (fixedUtcTimestamp !== undefined) {
      setSunTimestamp(fixedUtcTimestamp);
      return;
    }
    setSunTimestamp(Date.now());
    const timer = window.setInterval(
      () => setSunTimestamp(Date.now()),
      SUN_REFRESH_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [fixedUtcTimestamp]);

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
    const scene = globe.scene() as unknown as SceneLike;
    atmosphericRimRef.current?.removeFromParent();
    const atmosphericRim = createAtmosphericRim(globeRadius);
    atmosphericRimRef.current = atmosphericRim;
    scene.add(atmosphericRim);
    applySunLighting(globe, sunDirectionRef.current);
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
      applySunLighting(globe, sunDirectionRef.current);
      updateHtmlMarkerVisibility(globe, markerEventsRef.current);
      applySelectedMarkerClass(
        globe.scene() as unknown as SceneLike,
        selectedEventIdRef.current,
      );
      setContextLost(false);
      setGlobeReady(true);
      onViewChange(globe.pointOfView());
    };
    const handleControlsChange = () => {
      onViewChange(globe.pointOfView());
      updateHtmlMarkerVisibility(globe, markerEventsRef.current);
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
    updateHtmlMarkerVisibility(globe, markerEventsRef.current);
    applySelectedMarkerClass(
      globe.scene() as unknown as SceneLike,
      selectedEventIdRef.current,
    );
  }, [onViewChange]);

  useEffect(() => {
    if (!globeReady || !globeRef.current) {
      return;
    }
    applySunLighting(globeRef.current, sunDirection);
  }, [globeReady, sunDirection]);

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
      onAmbiguousPick({
        eventIds: pick.candidates.map((candidate) => candidate.eventId),
        anchor: tap,
      });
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
            showAtmosphere={false}
            animateIn={!reducedMotion}
            onGlobeReady={handleGlobeReady}
            htmlElementsData={markerEvents}
            htmlLat="latitude"
            htmlLng="longitude"
            htmlAltitude={MARKER_ALTITUDE}
            htmlElement={createMarkerElement}
            htmlTransitionDuration={0}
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
