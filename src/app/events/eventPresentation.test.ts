import { describe, expect, it } from "vitest";

import type { PulseEvent } from "./event";
import { filterEvents, sortEvents } from "./eventPresentation";

const events: PulseEvent[] = [
  {
    id: "usgs:small",
    sourceId: "small",
    sourceName: "U.S. Geological Survey",
    sourceNetwork: "nc",
    category: "earthquake",
    title: "Magnitude 2.0",
    locationName: "Small quake",
    occurredAt: "2027-01-01T12:00:00Z",
    magnitude: 2,
  },
  {
    id: "fixture-storm",
    category: "natural_disaster",
    title: "Coastal storm",
    locationName: "Example Bay",
    sourceName: "Local fixture",
    occurredAt: "2027-01-01T14:00:00Z",
  },
  {
    id: "usgs:large",
    sourceId: "large",
    sourceName: "U.S. Geological Survey",
    sourceIds: ["large", "alias-large"],
    sourceNetwork: "nc",
    category: "earthquake",
    title: "Magnitude 5.0",
    locationName: "Large quake",
    occurredAt: "2027-01-01T10:00:00Z",
    magnitude: 5,
  },
  {
    id: "usgs:tie",
    sourceId: "tie",
    sourceName: "U.S. Geological Survey",
    category: "earthquake",
    title: "Magnitude 5.0",
    locationName: "Recent tied quake",
    occurredAt: "2027-01-01T13:00:00Z",
    magnitude: 5,
  },
];

describe("event list presentation", () => {
  it("searches event place, ID aliases, and source identity", () => {
    expect(filterEvents(events, "example bay").map((event) => event.id)).toEqual([
      "fixture-storm",
    ]);
    expect(filterEvents(events, "alias-large").map((event) => event.id)).toEqual([
      "usgs:large",
    ]);
    expect(filterEvents(events, "geological survey")).toHaveLength(3);
  });

  it("sorts significant earthquakes by magnitude and newest ties without applying magnitude to other categories", () => {
    expect(
      sortEvents(events, "significant").map((event) => event.id),
    ).toEqual(["usgs:tie", "usgs:large", "usgs:small", "fixture-storm"]);
  });

  it("sorts all categories newest-first when requested", () => {
    expect(sortEvents(events, "newest").map((event) => event.id)).toEqual([
      "fixture-storm",
      "usgs:tie",
      "usgs:small",
      "usgs:large",
    ]);
  });
});
