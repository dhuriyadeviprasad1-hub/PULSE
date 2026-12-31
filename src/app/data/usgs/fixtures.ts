import type { PulseEvent } from "../../events/event";

export const VALID_USGS_FEATURE = {
  type: "Feature",
  properties: {
    mag: 4.7,
    place: "12 km N of Test City",
    time: 1767139200000,
    updated: 1767139300000,
    tz: null,
    url: "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
    detail:
      "https://earthquake.usgs.gov/fdsnws/event/1/query?eventid=us7000test&format=geojson",
    felt: null,
    status: "reviewed",
    tsunami: 0,
    net: "us",
    code: "7000test",
    ids: ",us7000test,us7000alias,"
      .replaceAll(",,", ",")
      .replace(/^,|,$/g, ""),
    sources: ",us,ci,"
      .replaceAll(",,", ",")
      .replace(/^,|,$/g, ""),
    types: ",origin,phase-data,"
      .replaceAll(",,", ",")
      .replace(/^,|,$/g, ""),
    magType: "mb",
    type: "earthquake",
    title: "M 4.7 - 12 km N of Test City",
  },
  geometry: {
    type: "Point",
    coordinates: [-122.4, 37.8, 9.25],
  },
  id: "us7000test",
} as const;

export const VALID_USGS_FEED = {
  type: "FeatureCollection",
  metadata: {
    generated: 1767139400000,
    url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson",
    title: "USGS All Earthquakes, Past Day",
    status: 200,
    api: "2.9.0",
    count: 1,
  },
  features: [VALID_USGS_FEATURE],
} as const;

export const MISSING_OPTIONAL_USGS_FEATURE = {
  type: "Feature",
  properties: {
    time: 1767139200000,
    status: "automatic",
  },
  geometry: {
    type: "Point",
    coordinates: [10, 20, null],
  },
  id: "us7000minimal",
} as const;

export const MALFORMED_USGS_FEATURE = {
  type: "Feature",
  properties: {
    time: "not-a-timestamp",
  },
  geometry: {
    type: "Point",
    coordinates: [10, 20],
  },
  id: "us7000bad",
} as const;

export const EXPECTED_VALID_USGS_EVENT: PulseEvent = {
  id: "usgs:us7000test",
  sourceId: "us7000test",
  sourceName: "U.S. Geological Survey",
  sourceUrl: "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
  sourceDetailUrl:
    "https://earthquake.usgs.gov/fdsnws/event/1/query?eventid=us7000test&format=geojson",
  sourceNetwork: "us",
  sourceContributors: ["us", "ci"],
  sourceIds: ["us7000test", "us7000alias"],
  sourceStatus: "reviewed",
  sourceType: "earthquake",
  category: "earthquake",
  title: "M 4.7 - 12 km N of Test City",
  locationName: "12 km N of Test City",
  latitude: 37.8,
  longitude: -122.4,
  occurredAt: "2025-12-31T00:00:00.000Z",
  updatedAt: "2025-12-31T00:01:40.000Z",
  fetchedAt: "2026-12-31T00:00:00.000Z",
  magnitude: 4.7,
  magnitudeType: "mb",
  depthKm: 9.25,
  attribution: "Credit: U.S. Geological Survey",
  rightsBoundary: "CONDITIONAL_CONTRIBUTOR_REVIEW",
};
