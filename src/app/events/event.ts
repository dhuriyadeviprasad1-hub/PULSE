export const EVENT_CATEGORIES = [
  "earthquake",
  "natural_disaster",
  "weather",
  "news",
  "space_launch",
  "internet",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export type PulseEvent = {
  id: string;
  sourceId?: string;
  sourceName?: string;
  sourceUrl?: string;
  sourceDetailUrl?: string;
  sourceNetwork?: string;
  sourceContributors?: readonly string[];
  sourceIds?: readonly string[];
  sourceStatus?: string;
  sourceType?: string;
  category: EventCategory;
  title: string;
  summary?: string;
  locationName?: string;
  latitude?: number;
  longitude?: number;
  occurredAt: string;
  updatedAt?: string;
  fetchedAt?: string;
  magnitude?: number;
  magnitudeType?: string;
  depthKm?: number;
  attribution?: string;
  rightsBoundary?: "CONDITIONAL_CONTRIBUTOR_REVIEW";
  metadata?: Record<string, unknown>;
};

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  earthquake: "Earthquakes",
  natural_disaster: "Natural hazards",
  weather: "Weather",
  news: "Reported events",
  space_launch: "Space launches",
  internet: "Internet measurements",
};

export const EVENT_CATEGORY_COLORS: Record<EventCategory, string> = {
  earthquake: "#f1ab66",
  natural_disaster: "#f27872",
  weather: "#69c8dd",
  news: "#d8a0ed",
  space_launch: "#8ecb91",
  internet: "#92aaf3",
};
