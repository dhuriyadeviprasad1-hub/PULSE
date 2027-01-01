import type { PulseEvent } from "./event";
import { EVENT_CATEGORY_LABELS } from "./event";
import {
  formatExactTime,
  formatRelativeTime,
  isLiveUsgsEvent,
} from "./eventPresentation";

type EventDetailsProps = {
  event: PulseEvent | null;
  onClose: () => void;
};

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="event-detail-fact" data-fact={label}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function EventDetails({ event, onClose }: EventDetailsProps) {
  const isEarthquake = event?.category === "earthquake";
  const liveUsgs = event ? isLiveUsgsEvent(event) : false;
  const coordinates =
    event?.latitude !== undefined && event.longitude !== undefined
      ? `${event.latitude}, ${event.longitude}`
      : undefined;

  return (
    <section
      aria-labelledby="event-details-title"
      className="event-details"
      data-inspecting={event ? "true" : "false"}
    >
      <div className="panel-heading">
        <h2 id="event-details-title">Event details</h2>
        {event && (
          <button className="text-button" onClick={onClose} type="button">
            Close details
          </button>
        )}
      </div>
      {event ? (
        <div className="details-content">
          <div className="event-detail-hero">
            {isEarthquake && event.magnitude !== undefined && (
              <p
                aria-label={`Magnitude ${event.magnitude}${event.magnitudeType ? ` ${event.magnitudeType}` : ""}`}
                className="event-detail-metric"
              >
                <span>M</span>
                <strong>{event.magnitude}</strong>
                {event.magnitudeType && (
                  <small>{event.magnitudeType}</small>
                )}
              </p>
            )}
            <div className="event-detail-heading">
              <div className="event-detail-eyebrow">
                <span className="category-label">
                  {EVENT_CATEGORY_LABELS[event.category]}
                </span>
                <span
                  className="event-detail-origin"
                  data-origin={liveUsgs ? "live" : "fixture"}
                >
                  {liveUsgs ? "LIVE · USGS" : "FIXTURE"}
                </span>
              </div>
              <h3>{event.title}</h3>
              {event.locationName && event.locationName !== event.title && (
                <p className="event-detail-location">{event.locationName}</p>
              )}
              <div className="event-detail-time">
                <time
                  dateTime={event.occurredAt}
                  title={formatExactTime(event.occurredAt)}
                >
                  {formatRelativeTime(event.occurredAt)}
                </time>
                <span>{formatExactTime(event.occurredAt)}</span>
              </div>
            </div>
          </div>
          {event.summary && (
            <p className="event-detail-summary">{event.summary}</p>
          )}

          <section className="event-detail-facts" aria-label="Event facts">
            <h4>Event facts</h4>
            <dl>
              {isEarthquake && event.depthKm !== undefined && (
                <Fact label="Depth" value={`${event.depthKm} km`} />
              )}
              {coordinates && <Fact label="Coordinates" value={coordinates} />}
              {event.sourceStatus && (
                <Fact label="Event status" value={event.sourceStatus} />
              )}
              {!isEarthquake && event.locationName && (
                <Fact label="Location" value={event.locationName} />
              )}
              {!isEarthquake && event.sourceType && (
                <Fact label="Event type" value={event.sourceType} />
              )}
            </dl>
          </section>

          <section className="event-detail-source" aria-label="Source and provenance">
            <h4>Source &amp; provenance</h4>
            <dl>
              <Fact label="Source" value={event.sourceName ?? "Local PULSE fixture"} />
              {event.sourceUrl && (
                <div className="event-detail-fact event-detail-source-link">
                  <dt>Original record</dt>
                  <dd>
                    <a href={event.sourceUrl} rel="noreferrer" target="_blank">
                      {liveUsgs
                        ? "Open original USGS event"
                        : "Open original source"}
                    </a>
                  </dd>
                </div>
              )}
              {event.attribution && (
                <Fact label="Attribution" value={event.attribution} />
              )}
              {event.sourceNetwork && (
                <Fact label="Network" value={event.sourceNetwork} />
              )}
              {event.sourceId && <Fact label="Source ID" value={event.sourceId} />}
              {event.sourceContributors &&
                event.sourceContributors.length > 0 && (
                  <Fact
                    label="Contributors"
                    value={event.sourceContributors.join(", ")}
                  />
                )}
              {event.sourceIds && event.sourceIds.length > 0 && (
                <Fact label="Event IDs" value={event.sourceIds.join(", ")} />
              )}
              {event.sourceType && isEarthquake && (
                <Fact label="Event type" value={event.sourceType} />
              )}
              {event.updatedAt && (
                <Fact
                  label="Source updated"
                  value={formatExactTime(event.updatedAt)}
                />
              )}
              {event.fetchedAt && (
                <Fact
                  label="Retrieved"
                  value={formatExactTime(event.fetchedAt)}
                />
              )}
            </dl>
          </section>
        </div>
      ) : (
        <p className="empty-details">
          Select an event from the list or globe to inspect its details.
        </p>
      )}
    </section>
  );
}
