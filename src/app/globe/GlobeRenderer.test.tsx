import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as THREE from "three";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GlobeView, type GlobeViewpoint } from "./GlobeView";
import GlobeRenderer from "./GlobeRenderer";
import {
  EVENT_CATEGORY_COLORS,
  EVENT_CATEGORIES,
  type PulseEvent,
} from "../events/event";
import { calculateSunPosition } from "./sunPosition";
import {
  applyHtmlMarkerVisibility,
  applySelectedMarkerClass,
} from "./markerVisibility";

const globeTestState = vi.hoisted(() => ({
  screenPoint: { x: 300, y: 200 },
  cameraPosition: { x: 0, y: 0, z: 4 },
  view: { lat: 14, lng: 8, altitude: 2.15 },
  props: {} as Record<string, unknown>,
  material: { shininess: 0, needsUpdate: false },
  lightPosition: { x: 0, y: 0, z: 0 },
  ambientIntensity: 0,
  directionalIntensity: 0,
  sceneObjects: [] as Array<{ element: HTMLElement; visible: boolean }>,
  addedObjects: [] as THREE.Object3D[],
  pointOfViewCalls: [] as Array<{
    view: Partial<GlobeViewpoint>;
    duration: number;
  }>,
}));

vi.mock("react-globe.gl", async () => {
  const React = await import("react");

  const controls = {
    enableRotate: false,
    enableZoom: false,
    enablePan: true,
    autoRotate: true,
    minDistance: 0,
    maxDistance: 0,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  };

  const globeMethods = {
    controls: () => controls,
    getGlobeRadius: () => 1,
    renderer: () => ({ setPixelRatio: () => undefined }),
    pointOfView: function (
      view?: Partial<GlobeViewpoint>,
      duration = 0,
    ) {
      if (view) {
        globeTestState.pointOfViewCalls.push({
          view: { ...view },
          duration,
        });
        Object.assign(globeTestState.view, view);
      }
      return globeTestState.view;
    },
    camera: () => ({ position: globeTestState.cameraPosition }),
    getCoords: (_lat: number, lng: number) => {
      const radians = (lng * Math.PI) / 180;
      return {
        x: Math.sin(radians),
        y: 0,
        z: Math.cos(radians),
      };
    },
    getScreenCoords: () => globeTestState.screenPoint,
    scene: () => ({
      add: (object: THREE.Object3D) => {
        globeTestState.addedObjects.push(object);
      },
      traverse: (callback: (object: unknown) => void) => {
        callback({
          geometry: { type: "SphereGeometry" },
          material: globeTestState.material,
        });
        globeTestState.sceneObjects.forEach(callback);
      },
    }),
    lights: () => [
      {
        type: "AmbientLight",
        get intensity() {
          return 0;
        },
        set intensity(value: number) {
          globeTestState.ambientIntensity = value;
        },
      },
      {
        type: "DirectionalLight",
        get intensity() {
          return 0;
        },
        set intensity(value: number) {
          globeTestState.directionalIntensity = value;
        },
        position: {
          set: (x: number, y: number, z: number) => {
            globeTestState.lightPosition = { x, y, z };
          },
        },
      },
    ],
  };

  const MockGlobe = React.forwardRef<
    import("react-globe.gl").GlobeMethods,
    {
      onGlobeReady?: () => void;
      [key: string]: unknown;
    }
  >(({ onGlobeReady, ...props }, ref) => {
    globeTestState.props = props;
    React.useImperativeHandle(
      ref,
      () => globeMethods as unknown as import("react-globe.gl").GlobeMethods,
    );
    React.useEffect(() => {
      if (typeof onGlobeReady === "function") {
        onGlobeReady();
      }
    }, [onGlobeReady]);

    return React.createElement("canvas", { "data-testid": "globe-canvas" });
  });

  return { default: MockGlobe };
});

const fixture: PulseEvent = {
  id: "test-marker",
  category: "earthquake",
  title: "Fixture marker",
  summary: "A deterministic interaction fixture.",
  locationName: "Test location",
  latitude: 0,
  longitude: 0,
  occurredAt: "2026-12-30T00:00:00.000Z",
};

const initialView: GlobeViewpoint = { lat: 14, lng: 8, altitude: 2.15 };

function setCanvasRect(left = 10, top = 20, width = 600, height = 400) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect);
}

function tap(canvas: HTMLElement, x: number, y: number) {
  fireEvent.pointerDown(canvas, {
    button: 0,
    pointerId: 1,
    pointerType: "mouse",
    clientX: x,
    clientY: y,
  });
  fireEvent.pointerUp(canvas, {
    button: 0,
    pointerId: 1,
    pointerType: "mouse",
    clientX: x,
    clientY: y,
  });
}

describe("GlobeRenderer integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    globeTestState.screenPoint = { x: 300, y: 200 };
    globeTestState.cameraPosition = { x: 0, y: 0, z: 4 };
    globeTestState.view = { ...initialView };
    globeTestState.props = {};
    globeTestState.material = { shininess: 0, needsUpdate: false };
    globeTestState.lightPosition = { x: 0, y: 0, z: 0 };
    globeTestState.ambientIntensity = 0;
    globeTestState.directionalIntensity = 0;
    globeTestState.sceneObjects = [];
    globeTestState.addedObjects = [];
    globeTestState.pointOfViewCalls = [];
    setCanvasRect();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      Object.assign(Object.create(null), {
        getExtension: () => null,
      }) as WebGL2RenderingContext,
    );
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: false,
      media: "",
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    });
  });

  it("selects an isolated marker from a canvas-relative CSS-pixel tap", async () => {
    const onSelectEvent = vi.fn();
    render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={onSelectEvent}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    const canvas = await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    tap(canvas, 310, 220);

    expect(onSelectEvent).toHaveBeenCalledWith(fixture.id);
  });

  it("anchors an overlapping-marker chooser at the pointer location", async () => {
    const onAmbiguousPick = vi.fn();
    render(
      <GlobeRenderer
        events={[fixture, { ...fixture, id: "test-marker-second" }]}
        onAmbiguousPick={onAmbiguousPick}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    const canvas = await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    tap(canvas, 310, 220);

    expect(onAmbiguousPick).toHaveBeenCalledWith({
      eventIds: ["test-marker", "test-marker-second"],
      anchor: { x: 310, y: 220 },
    });
  });

  it("uses the cinematic Earth visual configuration", async () => {
    render(
      <GlobeView
        events={[fixture]}
        fixedUtcTimestamp="2024-06-20T20:51:00Z"
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );

    expect(globeTestState.props.globeImageUrl).toContain(
      "earth-nasa-september-2004.jpg",
    );
    expect(globeTestState.props.backgroundColor).toBe("#05070b");
    expect(globeTestState.props.showAtmosphere).toBe(false);
    expect(globeTestState.material.shininess).toBe(18);
    expect(globeTestState.material.needsUpdate).toBe(true);
    const expected = calculateSunPosition(
      "2024-06-20T20:51:00Z",
    ).direction;
    expect(globeTestState.lightPosition).toEqual({
      x: expected.x,
      y: expected.y,
      z: expected.z,
    });

  });

  it("creates a lightweight custom Fresnel atmospheric rim", async () => {
    render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    const rim = globeTestState.addedObjects.find(
      (object) => object.userData.pulseAtmosphericRim,
    );
    expect(rim).toBeInstanceOf(THREE.Mesh);
    const mesh = rim as THREE.Mesh;
    expect(mesh.geometry).toBeInstanceOf(THREE.SphereGeometry);
    expect(
      (mesh.geometry as THREE.SphereGeometry).parameters.radius,
    ).toBeCloseTo(1.025);
    expect(mesh.material).toBeInstanceOf(THREE.ShaderMaterial);
    const material = mesh.material as THREE.ShaderMaterial;
    expect(material.side).toBe(THREE.FrontSide);
    expect(material.transparent).toBe(true);
    expect(material.depthWrite).toBe(false);
    expect(material.depthTest).toBe(true);
    expect(material.uniforms.rimColor.value.getHexString()).toBe("3b82c4");
    expect(material.uniforms.rimOpacity.value).toBe(0.35);
    expect(material.fragmentShader).toContain(
      "1.0 - abs(dot(normalize(vWorldNormal), viewDirection))",
    );
  });

  it("creates uniform circular markers with exact category colours", async () => {
    expect(EVENT_CATEGORY_COLORS).toEqual({
      earthquake: "#FF5B5B",
      natural_disaster: "#FFAD42",
      weather: "#35BDF2",
      news: "#A78BFA",
      space_launch: "#42D6A0",
      internet: "#6685FF",
    });
    const events = EVENT_CATEGORIES.map((category, index) => ({
      ...fixture,
      id: `category-${category}`,
      category,
      latitude: index,
      longitude: index * 10,
    }));
    render(
      <GlobeView
        events={events}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    const createMarker = globeTestState.props.htmlElement as
      | ((event: PulseEvent) => HTMLElement)
      | undefined;
    expect(createMarker).toBeTypeOf("function");
    expect(globeTestState.props.htmlElementsData).toEqual(events);
    expect(globeTestState.props.htmlLat).toBe("latitude");
    expect(globeTestState.props.htmlLng).toBe("longitude");
    expect(globeTestState.props.htmlAltitude).toBe(0.02);

    EVENT_CATEGORIES.forEach((category) => {
      const event = events.find((candidate) => candidate.category === category);
      const element = createMarker?.(event as PulseEvent);
      expect(element?.dataset.pulseMarkerCategory).toBe(category);
      expect(element?.style.getPropertyValue("--marker-color")).toBe(
        EVENT_CATEGORY_COLORS[category],
      );
      const shape = element?.querySelector(".pulse-marker-shape");
      expect(shape?.className).toBe("pulse-marker-shape");
      expect(shape?.classList.length).toBe(1);
      expect(shape?.className).toBe("pulse-marker-shape");
    });
  });

  it("hides selected and unselected HTML markers on the far side and restores near-side visibility", () => {
    const selected = document.createElement("div");
    selected.dataset.pulseMarkerId = "selected";
    selected.className = "pulse-marker is-selected";
    selected.style.visibility = "visible";
    const unselected = document.createElement("div");
    unselected.dataset.pulseMarkerId = "unselected";
    unselected.className = "pulse-marker";
    unselected.style.visibility = "visible";
    const selectedObject = { element: selected, visible: true };
    const unselectedObject = { element: unselected, visible: true };
    const scene = {
      traverse(callback: (object: unknown) => void) {
        callback(selectedObject);
        callback(unselectedObject);
      },
    };

    applyHtmlMarkerVisibility(scene, new Set());
    expect(selectedObject.visible).toBe(false);
    expect(selected.style.visibility).toBe("hidden");
    expect(unselectedObject.visible).toBe(false);
    expect(unselected.style.visibility).toBe("hidden");

    applyHtmlMarkerVisibility(
      scene,
      new Set(["selected", "unselected"]),
    );
    expect(selectedObject.visible).toBe(true);
    expect(selected.style.visibility).toBe("visible");
    expect(unselectedObject.visible).toBe(true);
    expect(unselected.style.visibility).toBe("visible");
  });

  it("applies selected styling through scene objects without changing visibility", () => {
    const selected = document.createElement("div");
    selected.dataset.pulseMarkerId = "selected";
    selected.className = "pulse-marker";
    selected.style.visibility = "hidden";
    const unselected = document.createElement("div");
    unselected.dataset.pulseMarkerId = "unselected";
    unselected.className = "pulse-marker is-selected";
    unselected.style.visibility = "visible";
    const scene = {
      traverse(callback: (object: unknown) => void) {
        callback({ element: selected, visible: false });
        callback({ element: unselected, visible: true });
      },
    };

    applySelectedMarkerClass(scene, "selected");
    expect(selected.classList.contains("is-selected")).toBe(true);
    expect(selected.style.visibility).toBe("hidden");
    expect(unselected.classList.contains("is-selected")).toBe(false);
    expect(unselected.style.visibility).toBe("visible");
  });

  it("marks the selected event with a restrained selected class", async () => {
    const onRestoreComplete = vi.fn();
    const { rerender } = render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    const canvas = await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    const createMarker = globeTestState.props.htmlElement as
      | ((event: PulseEvent) => HTMLElement)
      | undefined;
    const marker = createMarker?.(fixture);
    expect(marker).toBeDefined();
    canvas.parentElement?.append(marker as HTMLElement);
    globeTestState.sceneObjects.push({
      element: marker as HTMLElement,
      visible: true,
    });

    rerender(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={fixture.id}
      />,
    );

    await waitFor(() =>
      expect(marker?.classList.contains("is-selected")).toBe(true),
    );
  });

  it("uses a fixed UTC timestamp for deterministic Sun lighting", async () => {
    render(
      <GlobeView
        events={[fixture]}
        fixedUtcTimestamp="2024-06-20T20:51:00Z"
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    const expected = calculateSunPosition(
      "2024-06-20T20:51:00Z",
    ).direction;
    expect(globeTestState.lightPosition).toEqual({
      x: expected.x,
      y: expected.y,
      z: expected.z,
    });
    expect(globeTestState.ambientIntensity).toBe(0.3);
    expect(globeTestState.directionalIntensity).toBe(1.12);
  });

  it("cleans up the production Sun timer on unmount", async () => {
    const setIntervalSpy = vi.spyOn(window, "setInterval");
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    const { unmount } = render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 60_000);
    unmount();
    expect(clearIntervalSpy).toHaveBeenCalled();
  });

  it("focuses a selected event and restores a requested viewpoint", async () => {
    const onRestoreComplete = vi.fn();
    const { rerender } = render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={fixture.id}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    await waitFor(() =>
      expect(globeTestState.view).toMatchObject({ lat: 0, lng: 0 }),
    );

    rerender(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={{
          id: 7,
          view: { lat: 40, lng: 50, altitude: 3.25 },
        }}
        selectedEventId={null}
      />,
    );

    await waitFor(() =>
      expect(globeTestState.view).toEqual({
        lat: 40,
        lng: 50,
        altitude: 3.25,
      }),
    );
    expect(onRestoreComplete).toHaveBeenCalledWith(7);
    expect(globeTestState.pointOfViewCalls).toContainEqual({
      view: { lat: 40, lng: 50, altitude: 3.25 },
      duration: 550,
    });
  });

  it("invokes the camera with the selected event latitude and longitude", async () => {
    const seattle = {
      ...fixture,
      id: "seattle",
      latitude: 47.61,
      longitude: -122.33,
    };
    render(
      <GlobeView
        events={[seattle]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={seattle.id}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    await waitFor(() =>
      expect(globeTestState.pointOfViewCalls).toContainEqual({
        view: {
          lat: 47.61,
          lng: -122.33,
          altitude: 2.15,
        },
        duration: 650,
      }),
    );
  });

  it("updates the focus command when the selected event changes", async () => {
    const seattle = {
      ...fixture,
      id: "seattle",
      latitude: 47.61,
      longitude: -122.33,
    };
    const miami = {
      ...fixture,
      id: "miami",
      latitude: 25.76,
      longitude: -80.19,
    };
    const onRestoreComplete = vi.fn();
    const { rerender } = render(
      <GlobeView
        events={[seattle, miami]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={seattle.id}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(globeTestState.pointOfViewCalls).toContainEqual({
        view: {
          lat: 47.61,
          lng: -122.33,
          altitude: 2.15,
        },
        duration: 650,
      }),
    );

    rerender(
      <GlobeView
        events={[seattle, miami]}
        onRestoreComplete={onRestoreComplete}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={miami.id}
      />,
    );

    await waitFor(() =>
      expect(globeTestState.pointOfViewCalls).toContainEqual({
        view: {
          lat: 25.76,
          lng: -80.19,
          altitude: 2.15,
        },
        duration: 650,
      }),
    );
  });

  it("does not reissue focus when the same event remains selected", async () => {
    const { rerender } = render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={fixture.id}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(globeTestState.pointOfViewCalls).toContainEqual({
        view: { lat: 0, lng: 0, altitude: 2.15 },
        duration: 650,
      }),
    );
    const focusCallCount = globeTestState.pointOfViewCalls.filter(
      (call) =>
        call.view.lat === 0 &&
        call.view.lng === 0 &&
        call.duration === 650,
    ).length;

    rerender(
      <GlobeView
        events={[{ ...fixture }]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={fixture.id}
      />,
    );

    await waitFor(() =>
      expect(
        globeTestState.pointOfViewCalls.filter(
          (call) =>
            call.view.lat === 0 &&
            call.view.lng === 0 &&
            call.duration === 650,
        ),
      ).toHaveLength(focusCallCount),
    );
  });

  it("uses an immediate focus transition when reduced motion is requested", async () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
      media: "",
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    });
    render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={fixture.id}
      />,
    );

    await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(globeTestState.pointOfViewCalls).toContainEqual({
        view: { lat: 0, lng: 0, altitude: 2.15 },
        duration: 0,
      }),
    );
  });

  it("invokes camera reset with the initial viewpoint", async () => {
    render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={vi.fn()}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    await screen.findByTestId("globe-canvas");
    const reset = await screen.findByRole("button", { name: "Reset view" });
    await waitFor(() => expect(reset).toBeEnabled());
    fireEvent.click(reset);

    expect(globeTestState.pointOfViewCalls).toContainEqual({
      view: { lat: 14, lng: 8, altitude: 2.15 },
      duration: 550,
    });
  });

  it("ignores taps while context is lost and resumes after restoration", async () => {
    const onSelectEvent = vi.fn();
    render(
      <div>
        <GlobeView
          events={[fixture]}
          onRestoreComplete={vi.fn()}
          onSelectEvent={onSelectEvent}
          onViewChange={vi.fn()}
          restoreRequest={null}
          selectedEventId={null}
        />
        <button type="button">Accessible fixture list</button>
      </div>,
    );

    const canvas = await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    fireEvent(
      canvas,
      new Event("webglcontextlost", { bubbles: true, cancelable: true }),
    );
    expect(screen.getByText("Globe temporarily unavailable")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Accessible fixture list" }),
    ).toBeInTheDocument();

    tap(canvas, 310, 220);
    expect(onSelectEvent).not.toHaveBeenCalled();

    fireEvent(canvas, new Event("webglcontextrestored", { bubbles: true }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    expect(globeTestState.ambientIntensity).toBe(0.3);
    expect(globeTestState.directionalIntensity).toBe(1.12);
    tap(canvas, 310, 220);
    expect(onSelectEvent).toHaveBeenCalledWith(fixture.id);
  });

  it("reprojects marker positions after resize and camera changes", async () => {
    const onSelectEvent = vi.fn();
    render(
      <GlobeView
        events={[fixture]}
        onRestoreComplete={vi.fn()}
        onSelectEvent={onSelectEvent}
        onViewChange={vi.fn()}
        restoreRequest={null}
        selectedEventId={null}
      />,
    );

    const canvas = await screen.findByTestId("globe-canvas");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );
    globeTestState.screenPoint = { x: 420, y: 160 };
    globeTestState.cameraPosition = { x: 0.4, y: 0.2, z: 4 };
    setCanvasRect(40, 60, 800, 300);
    fireEvent(canvas, new Event("webglcontextlost", { cancelable: true }));
    fireEvent(canvas, new Event("webglcontextrestored"));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Reset view" })).toBeEnabled(),
    );

    tap(canvas, 460, 220);
    expect(onSelectEvent).toHaveBeenCalledWith(fixture.id);
  });
});
