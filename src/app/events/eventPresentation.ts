import {
  EVENT_CATEGORIES,
  EVENT_CATEGORY_LABELS,
  type PulseEvent,
} from "./event";

export type EventSortMode = "significant" | "newest";

export function isLiveUsgsEvent(event: PulseEvent): boolean {
  return (
    event.id.startsWith("usgs:") &&
    event.sourceName === "U.S. Geological Survey"
  );
}

export function filterEvents(
  events: readonly PulseEvent[],
  query: string,
): readonly PulseEvent[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return events;
  }

  return events.filter((event) =>
    [
      event.id,
      event.sourceId,
      event.sourceName,
      event.sourceNetwork,
      event.sourceContributors?.join(" "),
      event.sourceIds?.join(" "),
      event.title,
      event.summary,
      event.locationName,
      EVENT_CATEGORY_LABELS[event.category],
    ]
      .filter(Boolean)
      .some((value) => value?.toLowerCase().includes(normalizedQuery)),
  );
}

function eventTime(event: PulseEvent): number {
  const timestamp = Date.parse(event.occurredAt);
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}

function compareNewest(left: PulseEvent, right: PulseEvent): number {
  return eventTime(right) - eventTime(left);
}

function compareMagnitude(left: PulseEvent, right: PulseEvent): number {
  const leftMagnitude =
    typeof left.magnitude === "number" && Number.isFinite(left.magnitude)
      ? left.magnitude
      : Number.NEGATIVE_INFINITY;
  const rightMagnitude =
    typeof right.magnitude === "number" && Number.isFinite(right.magnitude)
      ? right.magnitude
      : Number.NEGATIVE_INFINITY;
  return rightMagnitude - leftMagnitude;
}

export function sortEvents(
  events: readonly PulseEvent[],
  mode: EventSortMode,
): readonly PulseEvent[] {
  const categoryOrder = new Map(
    EVENT_CATEGORIES.map((category, index) => [category, index]),
  );

  return events
    .map((event, index) => ({ event, index }))
    .sort(({ event: left, index: leftIndex }, { event: right, index: rightIndex }) => {
      if (mode === "newest") {
        return compareNewest(left, right) || leftIndex - rightIndex;
      }

      const categoryDifference =
        (categoryOrder.get(left.category) ?? 0) -
        (categoryOrder.get(right.category) ?? 0);
      if (categoryDifference !== 0) {
        return categoryDifference;
      }

      const significanceDifference =
        left.category === "earthquake" && right.category === "earthquake"
          ? compareMagnitude(left, right)
          : 0;
      return (
        significanceDifference ||
        compareNewest(left, right) ||
        leftIndex - rightIndex
      );
    })
    .map(({ event }) => event);
}

export function formatRelativeTime(
  timestamp: string,
  now = Date.now(),
): string {
  const eventTimestamp = Date.parse(timestamp);
  if (!Number.isFinite(eventTimestamp)) {
    return "Time unavailable";
  }

  const seconds = Math.round((eventTimestamp - now) / 1000);
  const absoluteSeconds = Math.abs(seconds);
  const units: Array<[number, Intl.RelativeTimeFormatUnit, number]> = [
    [60, "second", 1],
    [60, "minute", 60],
    [24, "hour", 60 * 60],
    [30, "day", 24 * 60 * 60],
    [12, "month", 30 * 24 * 60 * 60],
    [Number.POSITIVE_INFINITY, "year", 365 * 24 * 60 * 60],
  ];
  const [, unit, secondsPerUnit] =
    units.find(([limit, , scale]) => absoluteSeconds < limit * scale) ??
    units[units.length - 1];

  return new Intl.RelativeTimeFormat(undefined, {
    numeric: "auto",
    style: "short",
  }).format(Math.round(seconds / secondsPerUnit), unit);
}

export function formatExactTime(timestamp: string): string {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "Time unavailable" : date.toLocaleString();
}

export function eventPrimaryText(event: PulseEvent): string {
  return event.category === "earthquake"
    ? event.locationName || event.title
    : event.title;
}

export function eventSecondaryText(event: PulseEvent): string {
  if (event.category === "earthquake") {
    return event.sourceNetwork
      ? `Network ${event.sourceNetwork}`
      : isLiveUsgsEvent(event)
        ? "USGS event record"
        : "Local fixture";
  }

  const sourceName =
    event.sourceName && event.sourceName !== "Local fixture"
      ? event.sourceName
      : undefined;
  return [event.locationName, sourceName]
    .filter((value, index, values) => value && values.indexOf(value) === index)
    .join(" · ") || EVENT_CATEGORY_LABELS[event.category];
}
