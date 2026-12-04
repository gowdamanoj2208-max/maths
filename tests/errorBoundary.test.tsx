import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "../src/components/ErrorBoundary";

describe("application render error boundary", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows an accessible recovery action when a child render fails", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    function BrokenScreen() {
      throw new Error("render failure fixture");
    }

    render(
      <ErrorBoundary>
        <BrokenScreen />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert").textContent).toContain(
      "Your saved investigation remains on this device.",
    );
    expect(
      screen.getByRole("button", { name: "Return to the landing page" }),
    ).toBeTruthy();
  });
});
