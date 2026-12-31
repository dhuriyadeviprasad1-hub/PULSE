import { describe, expect, it } from "vitest";

import type { PulseEvent } from "../../events/event";
import {
  DEFAULT_USGS_PUBLICATION_POLICY,
  evaluateUsgsPublication,
  filterEligibleUsgsEvents,
  type UsgsPublicationPolicy,
} from "./publicationPolicy";

const conditionalEvent: PulseEvent = {
  id: "usgs:us7000test",
  sourceId: "us7000test",
  sourceName: "U.S. Geological Survey",
  sourceUrl: "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
  sourceNetwork: "us",
  sourceContributors: ["us", "ci"],
  sourceIds: ["us7000test", "us7000alias"],
  category: "earthquake",
  title: "Test earthquake",
  locationName: "Test location",
  latitude: 1,
  longitude: 2,
  occurredAt: "2026-12-31T00:00:00.000Z",
  rightsBoundary: "CONDITIONAL_CONTRIBUTOR_REVIEW",
};

const explicitPolicy: UsgsPublicationPolicy = {
  kind: "EXPLICIT_APPROVAL",
  approvedSourceIds: ["us7000test"],
  reviewedAt: "2026-12-31T00:00:00.000Z",
  reviewReference: "documented-test-review",
};

describe("USGS publication policy", () => {
  it("fails closed for conditional contributor-review records", () => {
    expect(
      evaluateUsgsPublication(
        conditionalEvent,
        DEFAULT_USGS_PUBLICATION_POLICY,
      ),
    ).toEqual({
      eligible: false,
      reason: "CONDITIONAL_CONTRIBUTOR_REVIEW",
    });
  });

  it("fails closed when rights status is missing", () => {
    const withoutRights = { ...conditionalEvent };
    delete withoutRights.rightsBoundary;
    expect(
      evaluateUsgsPublication(withoutRights, explicitPolicy),
    ).toEqual({ eligible: false, reason: "UNKNOWN_RIGHTS_STATUS" });
  });

  it("passes only an explicitly approved source ID through the documented path", () => {
    expect(
      evaluateUsgsPublication(conditionalEvent, explicitPolicy),
    ).toEqual({ eligible: true, event: conditionalEvent });
    expect(
      evaluateUsgsPublication(
        { ...conditionalEvent, sourceId: "us7000other" },
        explicitPolicy,
      ),
    ).toEqual({ eligible: false, reason: "NOT_EXPLICITLY_APPROVED" });
  });

  it("preserves provenance through policy evaluation", () => {
    const decision = evaluateUsgsPublication(
      conditionalEvent,
      explicitPolicy,
    );
    expect(decision).toMatchObject({
      eligible: true,
      event: {
        sourceNetwork: "us",
        sourceContributors: ["us", "ci"],
        sourceIds: ["us7000test", "us7000alias"],
        sourceUrl:
          "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
      },
    });
  });

  it("filters ineligible records from public presentation", () => {
    const other = {
      ...conditionalEvent,
      id: "usgs:us7000other",
      sourceId: "us7000other",
    };
    expect(
      filterEligibleUsgsEvents(
        [conditionalEvent, other],
        explicitPolicy,
      ),
    ).toEqual([conditionalEvent]);
  });
});
