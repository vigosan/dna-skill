import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { asciiFingerprint } from "@/features/fingerprint/ascii";
import { AsciiFingerprint } from "./ascii-fingerprint";

let reducedMotion = false;
const SIZE = { cols: 40, rows: 20 };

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

describe("AsciiFingerprint", () => {
  it("is one labelled image to assistive tech instead of hundreds of characters", () => {
    render(<AsciiFingerprint seed="a" label="DNA fingerprint for octocat" {...SIZE} />);
    expect(screen.getByRole("img", { name: "DNA fingerprint for octocat" })).toBeInTheDocument();
    expect(screen.getByTestId("ascii-art")).toHaveAttribute("aria-hidden", "true");
  });

  it("server-renders the final art so the mark exists before any script runs", () => {
    render(<AsciiFingerprint seed="a" label="x" {...SIZE} />);
    expect(screen.getByTestId("ascii-art").textContent).toBe(asciiFingerprint("a", SIZE).join("\n"));
  });

  it("shows the final art immediately for visitors who prefer reduced motion", () => {
    reducedMotion = true;
    render(<AsciiFingerprint seed="a" label="x" animated {...SIZE} />);
    expect(screen.getByTestId("ascii-fingerprint")).toHaveAttribute("data-ready");
    expect(screen.getByTestId("ascii-art").textContent).toBe(asciiFingerprint("a", SIZE).join("\n"));
  });

  it("starts from noise when animated so the reveal has somewhere to come from", () => {
    render(<AsciiFingerprint seed="a" label="x" animated {...SIZE} />);
    expect(screen.getByTestId("ascii-fingerprint")).toHaveAttribute("data-ready");
    expect(screen.getByTestId("ascii-art").textContent).not.toBe(asciiFingerprint("a", SIZE).join("\n"));
  });
});
