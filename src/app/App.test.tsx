import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { App } from "./App";

describe("PULSE application shell", () => {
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

  it("shows an honest development placeholder without live data", () => {
    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent("Under development");
    expect(screen.getByText(/No live data is connected/i)).toBeInTheDocument();
  });
});
