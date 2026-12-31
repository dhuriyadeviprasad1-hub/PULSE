import type { PulseEvent } from "../../events/event";

export type UsgsPublicationPolicy =
  | { kind: "NO_PUBLICATION" }
  | {
      kind: "EXPLICIT_APPROVAL";
      approvedSourceIds: readonly string[];
      reviewedAt: string;
      reviewReference: string;
    };

export const DEFAULT_USGS_PUBLICATION_POLICY: UsgsPublicationPolicy = {
  kind: "NO_PUBLICATION",
};

export type UsgsPublicationDecision =
  | { eligible: true; event: PulseEvent }
  | {
      eligible: false;
      reason:
        | "CONDITIONAL_CONTRIBUTOR_REVIEW"
        | "NOT_EXPLICITLY_APPROVED"
        | "UNKNOWN_RIGHTS_STATUS";
    };

export function evaluateUsgsPublication(
  event: PulseEvent,
  policy: UsgsPublicationPolicy,
): UsgsPublicationDecision {
  if (event.rightsBoundary !== "CONDITIONAL_CONTRIBUTOR_REVIEW") {
    return { eligible: false, reason: "UNKNOWN_RIGHTS_STATUS" };
  }
  if (policy.kind === "NO_PUBLICATION") {
    return {
      eligible: false,
      reason: "CONDITIONAL_CONTRIBUTOR_REVIEW",
    };
  }
  if (
    !event.sourceId ||
    !policy.reviewedAt ||
    !policy.reviewReference ||
    !policy.approvedSourceIds.includes(event.sourceId)
  ) {
    return { eligible: false, reason: "NOT_EXPLICITLY_APPROVED" };
  }
  return { eligible: true, event };
}

export function filterEligibleUsgsEvents(
  events: readonly PulseEvent[],
  policy: UsgsPublicationPolicy,
): readonly PulseEvent[] {
  return events.filter(
    (event) => evaluateUsgsPublication(event, policy).eligible,
  );
}
