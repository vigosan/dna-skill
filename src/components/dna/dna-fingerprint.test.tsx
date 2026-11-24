import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFingerprint } from "@/features/fingerprint/fingerprint";
import { DnaFingerprint } from "./dna-fingerprint";

let reducedMotion = false;

beforeEach(() => {
  reducedMotion = false;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reducedMotion : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

describe("DnaFingerprint", () => {
  it("renders exactly the deterministic geometry for its seed", () => {
    render(<DnaFingerprint seed="octocat@1.0" label="Fingerprint" />);
    const paths = screen.getByTestId("dna-fingerprint").querySelectorAll("path");
    expect([...paths].map((p) => p.getAttribute("d"))).toEqual(createFingerprint("octocat@1.0").rings);
  });

  it("is announced as an image with a label so screen readers skip thirty decorative paths", () => {
    render(<DnaFingerprint seed="a" label="DNA fingerprint for octocat" />);
    expect(screen.getByRole("img", { name: "DNA fingerprint for octocat" })).toBeInTheDocument();
  });

  it("twists inner rings more than outer ones toward the pointer, so the core feels alive", () => {
    render(<DnaFingerprint seed="a" label="Fingerprint" interactive />);
    fireEvent.pointerMove(window, { clientX: 900, clientY: 100 });
    const paths = [...screen.getByTestId("dna-fingerprint").querySelectorAll("path")];
    const inner = degrees(paths[0].style.transform);
    const outer = degrees(paths.at(-1)!.style.transform);
    expect(Math.abs(inner)).toBeGreaterThan(Math.abs(outer));
  });

  it("stays still when the visitor prefers reduced motion", () => {
    reducedMotion = true;
    render(<DnaFingerprint seed="a" label="Fingerprint" interactive />);
    fireEvent.pointerMove(window, { clientX: 900, clientY: 100 });
    screen
      .getByTestId("dna-fingerprint")
      .querySelectorAll("path")
      .forEach((path) => expect(path.style.transform).toBe(""));
  });

  it("unfolds from the core outward when animated", () => {
    render(<DnaFingerprint seed="a" label="Fingerprint" animated />);
    const paths = [...screen.getByTestId("dna-fingerprint").querySelectorAll("path")];
    expect(parseFloat(paths[0].style.getPropertyValue("--ring-delay"))).toBeLessThan(
      parseFloat(paths.at(-1)!.style.getPropertyValue("--ring-delay")),
    );
  });
});

function degrees(transform: string) {
  return parseFloat(transform.match(/rotate\((-?[\d.]+)deg\)/)?.[1] ?? "0");
}
