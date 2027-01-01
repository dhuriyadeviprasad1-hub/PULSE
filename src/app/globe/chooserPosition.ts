import type { ScreenPoint } from "./picking";

export type ChooserBounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type ChooserSize = {
  width: number;
  height: number;
};

export function positionChooser(
  anchor: ScreenPoint,
  size: ChooserSize,
  bounds: ChooserBounds,
  gap = 12,
): ScreenPoint {
  const minX = bounds.left + gap;
  const minY = bounds.top + gap;
  const maxX = Math.max(minX, bounds.right - size.width - gap);
  const maxY = Math.max(minY, bounds.bottom - size.height - gap);
  const right = anchor.x + gap;
  const left = anchor.x - size.width - gap;
  const below = anchor.y + gap;
  const above = anchor.y - size.height - gap;

  return {
    x: Math.min(Math.max(right + size.width <= bounds.right - gap ? right : left, minX), maxX),
    y: Math.min(Math.max(below + size.height <= bounds.bottom - gap ? below : above, minY), maxY),
  };
}
