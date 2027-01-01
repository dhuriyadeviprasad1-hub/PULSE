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
import earthquakesIcon from "../../SvgIcons/earthquakes.svg";
import type {
  AmbiguousPickRequest,
  GlobeViewpoint,
  RestoreRequest,
} from "./globe/GlobeView";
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
      onAmbiguousPick: (request: AmbiguousPickRequest) => void;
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
            <>
              <button
                onClick={() =>
                  onAmbiguousPick({
                    eventIds: events.slice(1, 3).map((event) => event.id),
                    anchor: { x: 300, y: 200 },
                  })
                }
                type="button"
              >
                Open mock chooser
              </button>
              {events.length > 6 && (
                <button
                  onClick={() =>
                    onAmbiguousPick({
                      eventIds: events.map((event) => event.id),
                      anchor: { x: 300, y: 200 },
                    })
                  }
                  type="button"
                >
                  Open full mock chooser
                </button>
              )}
            </>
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

  it("uses the earthquake SVG only for the Earthquakes layer control", () => {
    render(<App />);

    const layers = screen.getByRole("complementary", {
      name: "Observatory layers",
    });
    const earthquakeCheckbox = within(layers).getByRole("checkbox", {
      name: "Earthquakes",
    });
    const earthquakeIcon = earthquakeCheckbox.closest("label")?.querySelector("img");
    expect(earthquakeIcon).toHaveAttribute("alt", "");
    expect(earthquakeIcon).toHaveAttribute("aria-hidden", "true");
    expect(earthquakeIcon).toHaveAttribute("src", earthquakesIcon);
    expect(layers.querySelectorAll("img")).toHaveLength(1);
    for (const [name, slug] of [
      ["Natural hazards", "natural_disaster"],
      ["Weather", "weather"],
      ["Reported events", "news"],
      ["Space launches", "space_launch"],
      ["Internet measurements", "internet"],
    ]) {
      const checkbox = within(layers).getByRole("checkbox", { name });
      const label = checkbox.closest("label");
      expect(label?.querySelector(`.layer-symbol-${slug}`)).toBeInTheDocument();
      expect(label?.querySelector("img")).toBeNull();
    }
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
        "Select an event from the list or globe to inspect its details.",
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
      name: "Overlapping events",
    });
    expect(chooser).toBeInTheDocument();
    const eventChoices = within(chooser).getAllByRole("button", {
      name: /Fixture event/,
    });
    expect(eventChoices[0]).toHaveFocus();
    fireEvent.keyDown(eventChoices[0], { key: "ArrowDown" });
    expect(eventChoices[1]).toHaveFocus();
    fireEvent.keyDown(eventChoices[1], { key: "ArrowUp" });
    expect(eventChoices[0]).toHaveFocus();

    fireEvent.keyDown(chooser, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("dismisses the overlap chooser on outside input and restores focus", () => {
    enableWebGL();
    render(<App />);
    const openChooser = screen.getByRole("button", {
      name: "Open mock chooser",
    });
    openChooser.focus();
    fireEvent.click(openChooser);
    fireEvent.pointerDown(document.body);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openChooser).toHaveFocus();

    fireEvent.click(openChooser);
    fireEvent.wheel(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openChooser).toHaveFocus();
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

  it("searches overlapping groups and reports the remaining matches", () => {
    enableWebGL();
    const chooserFixtures = Array.from({ length: 7 }, (_, index) => ({
      ...singleFixture,
      id: `chooser-${index + 1}`,
      title: `Chooser event ${index + 1}`,
      locationName: `Chooser location ${index + 1}`,
    }));
    render(<App fixtureEvents={chooserFixtures} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Open full mock chooser" }),
    );

    const chooser = screen.getByRole("dialog", {
      name: "Overlapping events",
    });
    const search = within(chooser).getByRole("searchbox", {
      name: "Search overlapping events",
    });
    expect(search).toHaveFocus();
    fireEvent.change(search, { target: { value: "chooser event 7" } });

    expect(within(chooser).getByText("Showing 1 of 7 events")).toBeInTheDocument();
    expect(
      within(chooser).getByRole("button", { name: /Chooser event 7/ }),
    ).toBeInTheDocument();
    expect(
      within(chooser).queryByRole("button", { name: /Chooser event 1/ }),
    ).not.toBeInTheDocument();
  });

  it("keeps event search active when opening and closing details", () => {
    enableWebGL();
    render(<App />);
    const eventSearch = screen.getByRole("searchbox", {
      name: "Search events by place, event ID, or source",
    });
    fireEvent.change(eventSearch, { target: { value: "coastal storm" } });

    const eventsRegion = screen.getByRole("region", { name: "Events" });
    expect(within(eventsRegion).getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(
      within(eventsRegion).getByRole("button", {
        name: /Fixture event: coastal storm/,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Close details" }));

    expect(eventSearch).toHaveValue("coastal storm");
    expect(within(eventsRegion).getAllByRole("listitem")).toHaveLength(1);

    fireEvent.change(eventSearch, { target: { value: "no matching events" } });
    expect(within(eventsRegion).getByText("Showing 0 events of 6 events"))
      .toBeInTheDocument();
    expect(
      within(eventsRegion).getByText("No events match your search."),
    ).toBeInTheDocument();
    expect(within(eventsRegion).queryAllByRole("listitem")).toHaveLength(0);
  });

  it("applies significant and newest sorting to the visible event rows", () => {
    enableWebGL();
    const fixtures: PulseEvent[] = [
      {
        ...singleFixture,
        id: "small-quake",
        title: "Small quake",
        occurredAt: "2026-12-31T10:00:00.000Z",
        magnitude: 2,
      },
      {
        ...singleFixture,
        id: "large-quake",
        title: "Large quake",
        occurredAt: "2026-12-31T08:00:00.000Z",
        magnitude: 5,
      },
      {
        ...singleFixture,
        id: "new-storm",
        category: "natural_disaster",
        title: "New storm",
        occurredAt: "2027-01-01T10:00:00.000Z",
      },
    ];
    render(<App fixtureEvents={fixtures} />);

    const eventsRegion = screen.getByRole("region", { name: "Events" });
    const getVisibleTitles = () =>
      within(eventsRegion)
        .getAllByRole("listitem")
        .map((item) =>
          item.querySelector(".event-row")?.getAttribute("aria-label")?.split(";")[0],
        );
    expect(getVisibleTitles()).toEqual([
      "Large quake",
      "Small quake",
      "New storm",
    ]);

    fireEvent.click(within(eventsRegion).getByRole("button", { name: "Newest" }));
    expect(within(eventsRegion).getByRole("button", { name: "Newest" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(getVisibleTitles()).toEqual([
      "New storm",
      "Small quake",
      "Large quake",
    ]);
  });

  it("preserves long event titles and locations in details", () => {
    enableWebGL();
    const longTitle = `Fixture event: ${"coastal seismic reading ".repeat(8).trimEnd()}`;
    const longLocation = `Remote location ${"island chain ".repeat(10).trimEnd()}`;
    const event = {
      ...singleFixture,
      title: longTitle,
      locationName: longLocation,
    };
    render(<App fixtureEvents={[event]} />);

    fireEvent.click(
      within(screen.getByRole("region", { name: "Events" })).getByRole(
        "button",
        { name: /Fixture event: coastal seismic reading/ },
      ),
    );
    expect(screen.getByRole("heading", { level: 3, name: longTitle }))
      .toBeInTheDocument();
    expect(
      within(screen.getByRole("region", { name: "Event details" })).getByText(
        longLocation,
      ),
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
      screen.getByRole("link", { name: "Open original USGS event" }),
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
