import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useInView } from "./use-in-view";

let trigger: (isIntersecting: boolean) => void;
const disconnect = vi.fn();

beforeEach(() => {
  disconnect.mockClear();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        trigger = (isIntersecting) =>
          callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
});

function Probe({ once }: { once: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useInView(ref, { once });
  return <div ref={ref} data-testid="probe" />;
}

describe("useInView", () => {
  it("does not hide anything before the observer reports, so content stays visible without JavaScript", () => {
    render(<Probe once />);
    expect(screen.getByTestId("probe")).not.toHaveAttribute("data-offscreen");
  });

  it("holds the entrance while offscreen and releases it once seen, so motion plays where the reader is looking", () => {
    render(<Probe once />);
    act(() => trigger(false));
    expect(screen.getByTestId("probe")).toHaveAttribute("data-offscreen");
    act(() => trigger(true));
    expect(screen.getByTestId("probe")).not.toHaveAttribute("data-offscreen");
    expect(disconnect).toHaveBeenCalled();
  });

  it("keeps tracking when not once, so continuous motion pauses offscreen and saves battery", () => {
    render(<Probe once={false} />);
    act(() => trigger(true));
    act(() => trigger(false));
    expect(screen.getByTestId("probe")).toHaveAttribute("data-offscreen");
    expect(disconnect).not.toHaveBeenCalled();
  });
});
