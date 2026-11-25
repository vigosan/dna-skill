import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HelixCanvas } from "./helix-canvas";

let reducedMotion = false;
const requestFrame = vi.fn(() => 1);

beforeEach(() => {
  reducedMotion = false;
  requestFrame.mockClear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reducedMotion : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", requestFrame);
  vi.stubGlobal("cancelAnimationFrame", () => {});
  HTMLCanvasElement.prototype.getContext = (() =>
    new Proxy({}, { get: () => () => {}, set: () => true })) as never;
});

describe("HelixCanvas", () => {
  it("is one labelled image to assistive tech", () => {
    render(<HelixCanvas seed="a" label="DNA double helix" />);
    expect(screen.getByRole("img", { name: "DNA double helix" })).toBeInTheDocument();
  });

  it("draws once and stays still for visitors who prefer reduced motion", () => {
    reducedMotion = true;
    render(<HelixCanvas seed="a" label="x" />);
    expect(screen.getByTestId("helix")).toHaveAttribute("data-ready");
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it("starts the assembly animation for everyone else", () => {
    render(<HelixCanvas seed="a" label="x" />);
    expect(screen.getByTestId("helix")).toHaveAttribute("data-ready");
    expect(requestFrame).toHaveBeenCalled();
  });
});
