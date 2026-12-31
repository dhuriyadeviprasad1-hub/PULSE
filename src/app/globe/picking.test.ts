import { describe, expect, it } from "vitest";

import {
  PICKING_THRESHOLDS,
  PointerGestureTracker,
  isPointVisibleFromCamera,
  pickMarkerAt,
  type ProjectedMarker,
} from "./picking";

const marker = (
  eventId: string,
  x: number,
  y: number,
  visible = true,
): ProjectedMarker => ({
  eventId,
  title: eventId,
  x,
  y,
  visible,
});

describe("screen-space marker picking", () => {
  it("excludes points occluded by the globe, including near-limb far-side points", () => {
    expect(
      isPointVisibleFromCamera(
        { x: 0, y: 0, z: 1.02 },
        { x: 0, y: 0, z: 4 },
        1,
      ),
    ).toBe(true);
    expect(
      isPointVisibleFromCamera(
        { x: 0, y: 0, z: -1.02 },
        { x: 0, y: 0, z: 4 },
        1,
      ),
    ).toBe(false);
    expect(
      isPointVisibleFromCamera(
        { x: 0.98, y: 0, z: 0.2 },
        { x: 0, y: 0, z: 4 },
        1,
      ),
    ).toBe(false);
  });

  it("selects an isolated visible marker within the CSS-pixel hit radius", () => {
    expect(pickMarkerAt({ x: 101, y: 99 }, [marker("a", 100, 100)])).toEqual({
      type: "select",
      eventId: "a",
    });
  });

  it("excludes markers on the far side of the globe", () => {
    expect(
      pickMarkerAt({ x: 100, y: 100 }, [marker("far", 100, 100, false)]),
    ).toEqual({ type: "none" });
  });

  it("opens a chooser for exact overlaps rather than selecting arbitrarily", () => {
    expect(
      pickMarkerAt(
        { x: 100, y: 100 },
        [marker("b", 100, 100), marker("a", 100, 100)],
      ),
    ).toMatchObject({
      type: "choose",
      candidates: [{ eventId: "a" }, { eventId: "b" }],
    });
  });

  it("opens a chooser for close but distinct candidates", () => {
    expect(
      pickMarkerAt(
        { x: 100, y: 100 },
        [marker("a", 100, 100), marker("b", 118, 100)],
      ),
    ).toMatchObject({
      type: "choose",
      candidates: [{ eventId: "a" }, { eventId: "b" }],
    });
  });

  it("does not select on an empty-space tap", () => {
    expect(pickMarkerAt({ x: 150, y: 100 }, [marker("a", 100, 100)])).toEqual({
      type: "none",
    });
  });

  it("uses refreshed projected positions after viewport or camera changes", () => {
    const event = marker("a", 100, 100);
    expect(pickMarkerAt({ x: 100, y: 100 }, [event]).type).toBe("select");

    const resizedAndZoomedProjection = marker("a", 240, 180);
    expect(
      pickMarkerAt({ x: 240, y: 180 }, [resizedAndZoomedProjection]),
    ).toEqual({ type: "select", eventId: "a" });
  });

  it("uses configurable CSS-pixel thresholds", () => {
    expect(
      pickMarkerAt(
        { x: 100, y: 100 },
        [marker("a", 115, 100)],
        { ...PICKING_THRESHOLDS, hitRadiusPx: 10 },
      ),
    ).toEqual({ type: "none" });
  });
});

describe("pointer gesture suppression", () => {
  it("allows a stationary single-pointer tap", () => {
    const tracker = new PointerGestureTracker();
    tracker.begin(1, 10, 20);

    expect(tracker.end(1, 11, 21)).toEqual({ x: 11, y: 21 });
  });

  it("suppresses selection after a drag", () => {
    const tracker = new PointerGestureTracker();
    tracker.begin(1, 10, 20);
    tracker.move(1, 30, 20);

    expect(tracker.end(1, 30, 20)).toBeNull();
  });

  it("suppresses selection after a cancelled gesture", () => {
    const tracker = new PointerGestureTracker();
    tracker.begin(1, 10, 20);
    tracker.cancel(1, 10, 20);

    expect(tracker.end(1, 10, 20)).toBeNull();
  });

  it("suppresses selection for multi-pointer pinch gestures", () => {
    const tracker = new PointerGestureTracker();
    tracker.begin(1, 10, 20);
    tracker.begin(2, 30, 20);

    expect(tracker.end(1, 10, 20)).toBeNull();
    expect(tracker.end(2, 30, 20)).toBeNull();
  });
});
