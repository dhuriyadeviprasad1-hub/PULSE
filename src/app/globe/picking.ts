export type ScreenPoint = {
  x: number;
  y: number;
};

export type ProjectedMarker = ScreenPoint & {
  eventId: string;
  title: string;
  visible: boolean;
};

export type CartesianPoint = {
  x: number;
  y: number;
  z: number;
};

export type MarkerPick =
  | { type: "none" }
  | { type: "select"; eventId: string }
  | { type: "choose"; candidates: ProjectedMarker[] };

export type PickingThresholds = {
  hitRadiusPx: number;
  ambiguityRadiusPx: number;
  dragThresholdPx: number;
};

export const PICKING_THRESHOLDS: PickingThresholds = {
  hitRadiusPx: 20,
  ambiguityRadiusPx: 24,
  dragThresholdPx: 6,
};

export function isPointVisibleFromCamera(
  point: CartesianPoint,
  camera: CartesianPoint,
  globeRadius: number,
) {
  const direction = {
    x: point.x - camera.x,
    y: point.y - camera.y,
    z: point.z - camera.z,
  };
  const segmentLengthSquared =
    direction.x * direction.x +
    direction.y * direction.y +
    direction.z * direction.z;
  if (segmentLengthSquared === 0 || globeRadius <= 0) {
    return false;
  }

  const closestParameter =
    -(
      camera.x * direction.x +
      camera.y * direction.y +
      camera.z * direction.z
    ) / segmentLengthSquared;
  if (closestParameter >= 1) {
    return true;
  }
  if (closestParameter <= 0) {
    return false;
  }

  const closestPoint = {
    x: camera.x + closestParameter * direction.x,
    y: camera.y + closestParameter * direction.y,
    z: camera.z + closestParameter * direction.z,
  };
  const closestDistanceSquared =
    closestPoint.x * closestPoint.x +
    closestPoint.y * closestPoint.y +
    closestPoint.z * closestPoint.z;

  return closestDistanceSquared >= globeRadius * globeRadius;
}

export function pickMarkerAt(
  point: ScreenPoint,
  markers: readonly ProjectedMarker[],
  thresholds: Pick<
    PickingThresholds,
    "hitRadiusPx" | "ambiguityRadiusPx"
  > = PICKING_THRESHOLDS,
): MarkerPick {
  const candidates = markers
    .filter(
      (marker) =>
        marker.visible &&
        Number.isFinite(marker.x) &&
        Number.isFinite(marker.y),
    )
    .map((marker) => ({
      marker,
      distance: Math.hypot(marker.x - point.x, marker.y - point.y),
    }))
    .sort(
      (left, right) =>
        left.distance - right.distance ||
        left.marker.eventId.localeCompare(right.marker.eventId),
    );

  const closest = candidates[0];
  if (!closest || closest.distance > thresholds.hitRadiusPx) {
    return { type: "none" };
  }

  const ambiguous = candidates.filter(
    ({ marker, distance }) =>
      distance <= thresholds.hitRadiusPx + thresholds.ambiguityRadiusPx &&
      Math.hypot(
        marker.x - closest.marker.x,
        marker.y - closest.marker.y,
      ) <= thresholds.ambiguityRadiusPx,
  );

  if (ambiguous.length > 1) {
    return {
      type: "choose",
      candidates: ambiguous.map(({ marker }) => marker),
    };
  }

  return { type: "select", eventId: closest.marker.eventId };
}

type ActivePointer = {
  startX: number;
  startY: number;
};

export class PointerGestureTracker {
  private readonly activePointers = new Map<number, ActivePointer>();
  private primaryPointerId: number | null = null;
  private suppressed = false;

  constructor(private readonly dragThresholdPx = PICKING_THRESHOLDS.dragThresholdPx) {}

  begin(pointerId: number, x: number, y: number) {
    if (this.activePointers.size === 0) {
      this.primaryPointerId = pointerId;
      this.suppressed = false;
    } else {
      this.suppressed = true;
    }

    this.activePointers.set(pointerId, { startX: x, startY: y });
  }

  move(pointerId: number, x: number, y: number) {
    const pointer = this.activePointers.get(pointerId);
    if (
      pointer &&
      Math.hypot(x - pointer.startX, y - pointer.startY) >
        this.dragThresholdPx
    ) {
      this.suppressed = true;
    }
  }

  end(pointerId: number, x: number, y: number): ScreenPoint | null {
    return this.finish(pointerId, x, y, false);
  }

  cancel(pointerId: number, x: number, y: number) {
    this.finish(pointerId, x, y, true);
  }

  private finish(
    pointerId: number,
    x: number,
    y: number,
    cancelled: boolean,
  ): ScreenPoint | null {
    if (!this.activePointers.has(pointerId)) {
      return null;
    }

    this.suppressed ||= cancelled;
    this.activePointers.delete(pointerId);
    if (this.activePointers.size > 0) {
      return null;
    }

    const isTap =
      !this.suppressed && pointerId === this.primaryPointerId;
    this.primaryPointerId = null;
    this.suppressed = false;

    return isTap ? { x, y } : null;
  }
}
