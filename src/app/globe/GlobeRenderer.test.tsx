import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GlobeView, type GlobeViewpoint } from "./GlobeView";
import type { PulseEvent } from "../events/event";

const globeTestState = vi.hoisted(() => ({
  screenPoint: { x: 300, y: 200 },
  cameraPosition: { x: 0, y: 0, z: 4 },
  view: { lat: 14, lng: 8, altitude: 2.15 },
  props: {} as Record<string, unknown>,
  material: { shininess: 0, needsUpdate: false },
  lightPosition: { x: 0, y: 0, z: 0 },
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
    pointOfView: (view?: Partial<GlobeViewpoint>) => {
      if (view) {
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
      traverse: (callback: (object: unknown) => void) =>
        callback({
          geometry: { type: "SphereGeometry" },
          material: globeTestState.material,
        }),
    }),
    lights: () => [
      {
        type: "DirectionalLight",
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

  it("uses the cinematic Earth visual configuration", async () => {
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

    expect(globeTestState.props.globeImageUrl).toContain(
      "earth-nasa-september-2004.jpg",
    );
    expect(globeTestState.props.backgroundColor).toBe("#05070b");
    expect(globeTestState.props.atmosphereColor).toBe("#4db6ce");
    expect(globeTestState.props.atmosphereAltitude).toBe(0.09);
    expect(globeTestState.material.shininess).toBe(18);
    expect(globeTestState.material.needsUpdate).toBe(true);
    expect(globeTestState.lightPosition).toEqual({ x: -1, y: 0.8, z: 1 });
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
