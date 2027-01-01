import { describe, expect, it } from "vitest";

import {
  calculateSunPosition,
  subsolarLatLngToDirection,
} from "./sunPosition";

function expectVector(
  actual: { x: number; y: number; z: number },
  expected: { x: number; y: number; z: number },
  tolerance = 1e-9,
) {
  expect(actual.x).toBeCloseTo(expected.x, -Math.log10(tolerance));
  expect(actual.y).toBeCloseTo(expected.y, -Math.log10(tolerance));
  expect(actual.z).toBeCloseTo(expected.z, -Math.log10(tolerance));
}

function expectWithin(
  actual: number,
  expected: number,
  tolerance: number,
) {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

describe("calculateSunPosition", () => {
  it("matches the corrected 2024 March equinox reference", () => {
    const sun = calculateSunPosition("2024-03-20T03:06:00Z");
    expectWithin(sun.declinationDegrees, 0.000473, 0.01);
    expectWithin(sun.subsolarLongitudeDegrees, 135.350182, 0.1);
  });

  it("matches the corrected 2024 June solstice reference", () => {
    const sun = calculateSunPosition("2024-06-20T20:51:00Z");
    expectWithin(sun.declinationDegrees, 23.438615, 0.01);
    expectWithin(sun.subsolarLongitudeDegrees, -132.303082, 0.1);
  });

  it("matches the corrected 2024 December solstice reference", () => {
    const sun = calculateSunPosition("2024-12-21T09:20:00Z");
    expectWithin(sun.declinationDegrees, -23.438602, 0.01);
    expectWithin(sun.subsolarLongitudeDegrees, 39.566721, 0.1);
  });

  it("handles UTC midnight and date-boundary transitions", () => {
    const before = calculateSunPosition("2024-12-31T23:59:59Z");
    const after = calculateSunPosition("2025-01-01T00:00:00Z");
    expectWithin(before.subsolarLongitudeDegrees, -179.1378, 0.1);
    expectWithin(after.subsolarLongitudeDegrees, -179.1378, 0.1);
    expect(after.subsolarLongitudeDegrees).toBeLessThan(
      before.subsolarLongitudeDegrees,
    );
  });

  it("matches the corrected leap-year reference", () => {
    const sun = calculateSunPosition("2024-02-29T00:00:00Z");
    expectWithin(sun.declinationDegrees, -7.860511, 0.01);
    expectWithin(sun.subsolarLongitudeDegrees, -176.872211, 0.1);
  });

  it("matches the corrected January 1 reference", () => {
    const sun = calculateSunPosition("2024-01-01T00:00:00Z");
    expectWithin(sun.declinationDegrees, -23.058547, 0.01);
    expectWithin(sun.subsolarLongitudeDegrees, -179.226746, 0.1);
  });

  it("returns normalized direction vectors", () => {
    const sun = calculateSunPosition("2024-06-20T20:51:00Z");
    expect(Math.hypot(sun.direction.x, sun.direction.y, sun.direction.z)).toBeCloseTo(
      1,
      12,
    );
  });

  it("is deterministic for fixed UTC timestamps", () => {
    const first = calculateSunPosition("2024-06-20T20:51:00Z");
    const second = calculateSunPosition("2024-06-20T20:51:00Z");
    expect(first).toEqual(second);
  });

  it("rejects invalid timestamps", () => {
    expect(() => calculateSunPosition("not-a-date")).toThrow(
      "Invalid UTC timestamp.",
    );
  });
});

describe("subsolarLatLngToDirection", () => {
  it("converts known subsolar points to Globe.GL scene coordinates", () => {
    expectVector(
      subsolarLatLngToDirection(0, 0),
      { x: 0, y: 0, z: 1 },
    );
    expectVector(
      subsolarLatLngToDirection(0, 90),
      { x: 1, y: 0, z: 0 },
    );
    expectVector(
      subsolarLatLngToDirection(0, -90),
      { x: -1, y: 0, z: 0 },
    );
    expectVector(
      subsolarLatLngToDirection(90, 0),
      { x: 0, y: 1, z: 0 },
    );
  });
});
