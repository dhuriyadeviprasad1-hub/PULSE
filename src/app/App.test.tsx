import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "./App";

vi.mock("./globe/GlobeRenderer", () => ({
  default: () => <div data-testid="globe-renderer" />,
}));

describe("PULSE application shell", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  it("renders the main application landmark", () => {
    render(<App />);

    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("displays the PULSE identity and tagline", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "PULSE" }),
    ).toBeInTheDocument();
    expect(screen.getByText("The world never stops.")).toBeInTheDocument();
  });

  it("shows the empty-data state without inventing events", async () => {
    render(<App />);

    expect(screen.getByText("No events")).toBeInTheDocument();
    expect(
      await screen.findByRole("alert", { name: "Globe unavailable" }),
    ).toBeInTheDocument();
  });

  it("shows a retryable fallback when WebGL 2 is unavailable", async () => {
    render(<App />);

    expect(
      await screen.findByRole("alert", { name: "Globe unavailable" }),
    ).toHaveTextContent("This device cannot display the interactive globe");
    expect(
      screen.getByRole("button", { name: "Retry globe" }),
    ).toBeInTheDocument();
  });
});
