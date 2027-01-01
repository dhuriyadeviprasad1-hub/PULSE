import type { PulseEvent } from "./event";
import { EVENT_CATEGORY_COLORS } from "./event";
import {
  eventPrimaryText,
  eventSecondaryText,
  formatExactTime,
  formatRelativeTime,
  isLiveUsgsEvent,
} from "./eventPresentation";

type EventRowProps = {
  event: PulseEvent;
  selected: boolean;
  onSelect: (eventId: string) => void;
  className?: string;
  "data-chooser-event"?: boolean;
};

export function EventRow({
  event,
  selected,
  onSelect,
  className,
  "data-chooser-event": chooserEvent,
}: EventRowProps) {
  const origin = isLiveUsgsEvent(event) ? "LIVE" : "FIXTURE";
  const magnitude =
    event.category === "earthquake" && event.magnitude !== undefined
      ? `M ${event.magnitude}`
      : undefined;

  return (
    <button
      aria-label={`${event.title}; ${origin.toLowerCase()} event; ${eventPrimaryText(event)}; ${formatExactTime(event.occurredAt)}`}
      aria-pressed={selected}
      className={["event-row", className].filter(Boolean).join(" ")}
      data-chooser-event={chooserEvent ? "true" : undefined}
      onClick={() => onSelect(event.id)}
      type="button"
    >
      <span
        aria-hidden="true"
        className="event-row-indicator"
        style={{ backgroundColor: EVENT_CATEGORY_COLORS[event.category] }}
      />
      {magnitude && <span className="event-row-magnitude">{magnitude}</span>}
      <span className="event-row-primary-text" title={eventPrimaryText(event)}>
        {eventPrimaryText(event)}
      </span>
      <time
        className="event-row-time"
        dateTime={event.occurredAt}
        title={formatExactTime(event.occurredAt)}
      >
        {formatRelativeTime(event.occurredAt)}
      </time>
      <span className="event-row-origin" data-origin={origin.toLowerCase()}>
        {origin}
      </span>
      <span className="event-row-secondary" title={eventSecondaryText(event)}>
        {eventSecondaryText(event)}
      </span>
    </button>
  );
}
