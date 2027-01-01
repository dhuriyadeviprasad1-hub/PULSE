import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";
import type { PulseEvent } from "./events/event";
import type { GlobeViewpoint, RestoreRequest } from "./globe/GlobeView";
import type { UsgsAdapterLike } from "./data/usgs/useUsgsEarthquakes";
import type { UsgsFetchResult } from "./data/usgs/usgsAdapter";
import type { UsgsPublicationPolicy } from "./data/usgs/publicationPolicy";

const createUsgsAdapterMock = vi.hoisted(() =>
  vi.fn(() => ({
    fetch: vi.fn().mockResolvedValue({
      events: [],
      cacheStatus: "network",
      fetchedAt: "2026-12-31T00:00:00.000Z",
    }),
  })),
);

vi.mock("./data/usgs/usgsAdapter", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("./data/usgs/usgsAdapter")>();
  return {
    ...actual,
    createUsgsAdapter: createUsgsAdapterMock,
  };
});

vi.mock("./globe/GlobeRenderer", async () => {
  const { useState } = await import("react");

  return {
    default: ({
      events,
      onAmbiguousPick,
      onRestoreComplete,
      onSelectEvent,
      onViewChange,
      restoreRequest,
      selectedEventId,
    }: {
      events: readonly PulseEvent[];
      onAmbiguousPick: (eventIds: string[]) => void;
      onRestoreComplete: (requestId: number) => void;
      onSelectEvent: (eventId: string) => void;
      onViewChange: (view: GlobeViewpoint) => void;
      restoreRequest: RestoreRequest | null;
      selectedEventId: string | null;
    }) => {
      const [contextLost, setContextLost] = useState(false);

      return (
        <div data-testid="globe-renderer">
          {restoreRequest && (
            <button
              onClick={() => onRestoreComplete(restoreRequest.id)}
              type="button"
            >
              Acknowledge restore {restoreRequest.view.lat}/
              {restoreRequest.view.lng}
            </button>
          )}
          <button
            onClick={() =>
              onViewChange({ lat: 40, lng: 50, altitude: 3.25 })
            }
            type="button"
          >
            Change mock globe view
          </button>
          {events.map((event) => (
            <button
              aria-pressed={event.id === selectedEventId}
              key={event.id}
              onClick={() => onSelectEvent(event.id)}
              type="button"
            >
              Mock marker: {event.title}
            </button>
          ))}
          {events.length > 1 && (
            <button
              onClick={() =>
                onAmbiguousPick(events.slice(1, 3).map((event) => event.id))
              }
              type="button"
            >
              Open mock chooser
            </button>
          )}
          <button onClick={() => setContextLost(true)} type="button">
            Simulate context loss
          </button>
          {contextLost && (
            <p role="alert">Globe temporarily unavailable</p>
          )}
        </div>
      );
    },
  };
});

const singleFixture: PulseEvent = {
  id: "single-fixture",
  category: "earthquake",
  title: "Fixture event: single record",
  summary: "A local test fixture.",
  locationName: "Test location",
  latitude: 1,
  longitude: 2,
  occurredAt: "2026-12-30T00:00:00.000Z",
};

const liveUsgsEvent: PulseEvent = {
  id: "usgs:us7000test",
  sourceId: "us7000test",
  sourceName: "U.S. Geological Survey",
  sourceUrl: "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
  sourceNetwork: "us",
  sourceContributors: ["us", "ci"],
  sourceIds: ["us7000test", "us7000alias"],
  category: "earthquake",
  title: "Live USGS earthquake",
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

function adapterResult(
  events: readonly PulseEvent[],
): UsgsFetchResult {
  return {
    events,
    cacheStatus: "network",
    fetchedAt: "2026-12-31T00:00:00.000Z",
  };
}

function adapterWith(
  events: readonly PulseEvent[],
): UsgsAdapterLike {
  return {
    fetch: vi.fn().mockResolvedValue(adapterResult(events)),
  };
}

function enableWebGL() {
  const fakeContext = Object.create(null) as WebGL2RenderingContext;
  fakeContext.getExtension = () => null;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    fakeContext,
  );
}

describe("PULSE application shell", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders the main landmark and PULSE identity", () => {
    render(<App />);

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "PULSE" }),
    ).toBeInTheDocument();
    expect(screen.getByText("The world never stops.")).toBeInTheDocument();
  });

  it("handles zero fixture events without inventing records", () => {
    render(<App fixtureEvents={[]} />);

    expect(
      screen.getByText("No events match the enabled layers."),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("keeps the accessible event list available when WebGL is unavailable", async () => {
    render(<App />);

    expect(
      await screen.findByRole("alert", { name: "Globe unavailable" }),
    ).toHaveTextContent("This device cannot display the interactive globe");
    expect(screen.getByRole("region", { name: "Events" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(
      screen.getByRole("button", { name: "Retry globe" }),
    ).toBeInTheDocument();
  });

  it("handles one fixture event", () => {
    render(<App fixtureEvents={[singleFixture]} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByText("1"),
    ).toBeInTheDocument();
  });

  it("synchronizes selection between a marker, the event list, and details", async () => {
    enableWebGL();
    render(<App />);

    fireEvent.click(
      within(await screen.findByTestId("globe-renderer")).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    );

    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        {
        name: /Fixture event: coastal seismic reading/,
        },
      ),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Fixture event: coastal seismic reading",
      }),
    ).toBeInTheDocument();
  });

  it("scrolls a globe-selected row into the event list", async () => {
    enableWebGL();
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: scrollTo,
    });
    const longFixtures = Array.from({ length: 19 }, (_, index) => ({
      ...singleFixture,
      id: `long-${index}`,
      title: `Long fixture ${index + 1}`,
      category:
        ["earthquake", "natural_disaster", "weather", "news", "space_launch", "internet"][index % 6] as PulseEvent["category"],
    }));
    render(<App fixtureEvents={longFixtures} />);

    fireEvent.click(
      within(await screen.findByTestId("globe-renderer")).getByRole(
        "button",
        { name: "Mock marker: Long fixture 19" },
      ),
    );

    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Long fixture 19/ },
      ),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("clears selection when the selected event's layer is hidden", () => {
    enableWebGL();
    render(<App />);
    fireEvent.click(
      within(screen.getByTestId("globe-renderer")).getByRole("button", {
        name: "Mock marker: Fixture event: coastal seismic reading",
      }),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Earthquakes" }));

    expect(
      screen.getByText(
        "Select an event from the list or globe to inspect its fixture details.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        level: 3,
        name: "Fixture event: coastal seismic reading",
      }),
    ).not.toBeInTheDocument();
  });

  it("restores the pre-selection view and filter state when details close", async () => {
    enableWebGL();
    render(<App />);
    const renderer = await screen.findByTestId("globe-renderer");

    fireEvent.click(
      within(renderer).getByRole("button", {
        name: "Change mock globe view",
      }),
    );
    fireEvent.click(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Weather" }));
    expect(screen.getByRole("checkbox", { name: "Weather" })).not.toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Close details" }));

    expect(screen.getByRole("checkbox", { name: "Weather" })).toBeChecked();
    expect(
      within(await screen.findByTestId("globe-renderer")).getByRole(
        "button",
        { name: /Acknowledge restore 40\/50/ },
      ),
    ).toBeInTheDocument();
  });

  it("keeps the event interface usable after context loss", () => {
    enableWebGL();
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Simulate context loss" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Globe temporarily unavailable",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    ).toBeInTheDocument();
  });

  it("opens a keyboard-operable chooser and dismisses it with Escape", async () => {
    enableWebGL();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Open mock chooser" }));

    const chooser = screen.getByRole("dialog", {
      name: "Choose an overlapping event",
    });
    expect(chooser).toBeInTheDocument();
    expect(
      within(chooser).getByRole("button", {
        name: /Fixture event: coastal storm/,
      }),
    ).toHaveFocus();

    fireEvent.keyDown(chooser, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("uses chooser selection for event details", () => {
    enableWebGL();
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Open mock chooser" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: /Fixture event: coastal storm/,
      }),
    );

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Fixture event: coastal storm",
      }),
    ).toBeInTheDocument();
  });

  it("shows rights-pending without presenting conditional live records", async () => {
    enableWebGL();
    render(
      <App
        enableLiveUsgs
        usgsAdapter={adapterWith([liveUsgsEvent])}
      />,
    );

    expect(
      await screen.findByText(/public display is pending contributor-rights review/),
    ).toBeInTheDocument();
    expect(screen.queryByText("Live USGS earthquake")).not.toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    ).toBeInTheDocument();
  });

  it("keeps the default live adapter stable across App rerenders", async () => {
    enableWebGL();
    createUsgsAdapterMock.mockClear();
    const { rerender } = render(<App enableLiveUsgs />);
    rerender(<App enableLiveUsgs />);

    expect(
      await screen.findByText("Live USGS feed returned no earthquakes."),
    ).toBeInTheDocument();
    expect(createUsgsAdapterMock).not.toHaveBeenCalled();
  });

  it("shows live request failure without falling back to fixture live data", async () => {
    enableWebGL();
    const adapter: UsgsAdapterLike = {
      fetch: vi.fn().mockRejectedValue(
        Object.assign(new Error("offline"), { code: "NETWORK" }),
      ),
    };
    render(<App enableLiveUsgs usgsAdapter={adapter} />);

    expect(
      await screen.findByText(/Live USGS request failed \(NETWORK\)/),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Live USGS earthquake")).not.toBeInTheDocument();
  });

  it("distinguishes a valid empty live feed", async () => {
    enableWebGL();
    render(<App enableLiveUsgs usgsAdapter={adapterWith([])} />);

    expect(
      await screen.findByText("Live USGS feed returned no earthquakes."),
    ).toBeInTheDocument();
  });

  it("presents explicitly approved live records through the policy path", async () => {
    enableWebGL();
    render(
      <App
        enableLiveUsgs
        publicationPolicy={explicitPolicy}
        usgsAdapter={adapterWith([liveUsgsEvent])}
      />,
    );

    expect(
      await screen.findByText(/Live USGS earthquakes available/),
    ).toBeInTheDocument();
    const liveToggle = screen.getByRole("checkbox", {
      name: "Live USGS earthquakes",
    });
    expect(liveToggle).toBeEnabled();
    fireEvent.click(liveToggle);
    fireEvent.click(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Live USGS earthquake/ },
      ),
    );

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Live USGS earthquake",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "U.S. Geological Survey" }),
    ).toHaveAttribute(
      "href",
      "https://earthquake.usgs.gov/earthquakes/eventpage/us7000test",
    );
  });

  it("keeps live records synchronized with earthquake category filtering", async () => {
    enableWebGL();
    render(
      <App
        enableLiveUsgs
        publicationPolicy={explicitPolicy}
        usgsAdapter={adapterWith([liveUsgsEvent])}
      />,
    );
    await screen.findByText(/Live USGS earthquakes available/);
    fireEvent.click(
      screen.getByRole("checkbox", { name: "Live USGS earthquakes" }),
    );
    expect(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Live USGS earthquake/ },
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Earthquakes" }));
    expect(screen.queryByText("Live USGS earthquake")).not.toBeInTheDocument();
  });

  it("shows stale state after successful live retrieval then refresh failure", async () => {
    enableWebGL();
    const adapter: UsgsAdapterLike = {
      fetch: vi
        .fn()
        .mockResolvedValueOnce(adapterResult([liveUsgsEvent]))
        .mockRejectedValueOnce(
          Object.assign(new Error("offline"), { code: "NETWORK" }),
        ),
    };
    render(
      <App
        enableLiveUsgs
        publicationPolicy={explicitPolicy}
        usgsAdapter={adapter}
      />,
    );
    await screen.findByText(/Live USGS earthquakes available/);
    fireEvent.click(
      screen.getByRole("button", { name: "Refresh live USGS" }),
    );

    expect(
      await screen.findByText(/Live USGS data is stale/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Live USGS earthquakes" }),
    ).toBeEnabled();
  });
});
