import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFingerprint } from "@/features/fingerprint/fingerprint";
import { DnaFingerprint } from "./dna-fingerprint";

let reducedMotion = false;

beforeEach(() => {
  reducedMotion = false;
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

  it("twists toward the pointer when interactive", () => {
    render(<DnaFingerprint seed="a" label="Fingerprint" interactive />);
    fireEvent.pointerMove(window, { clientX: 900, clientY: 100 });
    expect(screen.getByTestId("dna-fingerprint").style.getPropertyValue("--twist")).not.toBe("");
  });

  it("stays still when the visitor prefers reduced motion", () => {
    reducedMotion = true;
    render(<DnaFingerprint seed="a" label="Fingerprint" interactive />);
    fireEvent.pointerMove(window, { clientX: 900, clientY: 100 });
    expect(screen.getByTestId("dna-fingerprint").style.getPropertyValue("--twist")).toBe("");
  });
});
