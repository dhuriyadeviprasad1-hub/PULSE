import { describe, expect, it } from "vitest";

import { positionChooser } from "./chooserPosition";

describe("overlap chooser placement", () => {
  const bounds = { left: 100, top: 50, right: 700, bottom: 550 };
  const size = { width: 300, height: 320 };

  it("places the chooser near the pick and flips it away from viewport edges", () => {
    expect(positionChooser({ x: 250, y: 150 }, size, bounds)).toEqual({
      x: 262,
      y: 162,
    });
    expect(positionChooser({ x: 680, y: 530 }, size, bounds)).toEqual({
      x: 368,
      y: 198,
    });
  });

  it("clamps the chooser inside the usable globe bounds when neither side fits", () => {
    expect(
      positionChooser({ x: 110, y: 60 }, size, {
        left: 100,
        top: 50,
        right: 350,
        bottom: 300,
      }),
    ).toEqual({ x: 112, y: 62 });
  });
});
