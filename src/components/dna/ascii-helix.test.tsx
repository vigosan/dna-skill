import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { helixFrame } from "@/features/helix/helix";
import { AsciiHelix } from "./ascii-helix";

let reducedMotion = false;
const SIZE = { cols: 60, rows: 30 };
const STILL = helixFrame("a", { ...SIZE, angle: 0 }).join("\n");

beforeEach(() => {
  reducedMotion = false;
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reducedMotion : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

describe("AsciiHelix", () => {
  it("is one labelled image to assistive tech instead of thousands of characters", () => {
    render(<AsciiHelix seed="a" label="Rotating DNA helix" {...SIZE} />);
    expect(screen.getByRole("img", { name: "Rotating DNA helix" })).toBeInTheDocument();
    expect(screen.getByTestId("ascii-art")).toHaveAttribute("aria-hidden", "true");
  });

  it("server-renders a still frame so the helix exists before any script runs", () => {
    render(<AsciiHelix seed="a" label="x" {...SIZE} />);
    expect(screen.getByTestId("ascii-art").textContent).toBe(STILL);
  });

  it("stays on the still frame for visitors who prefer reduced motion", () => {
    reducedMotion = true;
    render(<AsciiHelix seed="a" label="x" animated {...SIZE} />);
    expect(screen.getByTestId("ascii-helix")).toHaveAttribute("data-ready");
    expect(screen.getByTestId("ascii-art").textContent).toBe(STILL);
  });

  it("starts from noise when animated so the helix decodes into view", () => {
    render(<AsciiHelix seed="a" label="x" animated {...SIZE} />);
    expect(screen.getByTestId("ascii-helix")).toHaveAttribute("data-ready");
    expect(screen.getByTestId("ascii-art").textContent).not.toBe(STILL);
  });
});
