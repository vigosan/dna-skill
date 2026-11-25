import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { previewTimeline } from "@/features/analysis/preview";
import { AnalysisView } from "./analysis-view";

vi.mock("@/components/dna/helix-canvas", () => ({
  HelixCanvas: ({ built }: { built?: number }) => <div data-testid="helix" data-built={built} />,
}));

const finish = (scenario: Parameters<typeof previewTimeline>[0]) =>
  act(() => {
    vi.advanceTimersByTime(previewTimeline(scenario).at(-1)!.at);
  });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("AnalysisView", () => {
  it("says it is a simulated preview, so nobody mistakes it for a real analysis of their account", () => {
    render(<AnalysisView username="octocat" scenario="success" />);
    expect(screen.getByTestId("preview-notice")).toHaveTextContent(/simulated/i);
  });

  it("shows the first stage running and the rest pending while it works", () => {
    render(<AnalysisView username="octocat" scenario="success" />);
    const statuses = screen.getAllByTestId("stage").map((stage) => stage.dataset.status);
    expect(statuses[0]).toBe("running");
    expect(statuses.slice(1).every((status) => status === "pending")).toBe(true);
  });

  it("builds the helix in step with completed stages, so the visual is the progress", () => {
    render(<AnalysisView username="octocat" scenario="success" />);
    expect(screen.getByTestId("helix").dataset.built).toBe("0");
    act(() => {
      vi.advanceTimersByTime(previewTimeline("success")[0].at);
    });
    expect(Number(screen.getByTestId("helix").dataset.built)).toBeGreaterThan(0);
  });

  it("ends with every stage done and an honest note that the real engine is still coming", () => {
    render(<AnalysisView username="octocat" scenario="success" />);
    finish("success");
    expect(screen.getAllByTestId("stage").every((stage) => stage.dataset.status === "done")).toBe(true);
    expect(screen.getByTestId("analysis-done")).toHaveTextContent(/preview/i);
  });

  it("opens the real DNA at the end when that account has a published profile", () => {
    render(<AnalysisView username="vigosan" scenario="success" profileUrl="/@vigosan" />);
    finish("success");
    expect(screen.getByTestId("open-profile")).toHaveAttribute("href", "/@vigosan");
  });

  it("names the missing account and offers another try when the user doesn't exist", () => {
    render(<AnalysisView username="octocat" scenario="not-found" />);
    finish("not-found");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("We couldn't find @octocat");
    expect(screen.getByTestId("try-another")).toHaveAttribute("href", "/");
  });

  it("refuses to guess when there is too little evidence", () => {
    render(<AnalysisView username="octocat" scenario="insufficient-evidence" />);
    finish("insufficient-evidence");
    expect(screen.getByTestId("analysis-failure")).toHaveTextContent(/rather say nothing than guess/i);
  });

  it("lets the visitor retry transient failures from the first stage", async () => {
    render(<AnalysisView username="octocat" scenario="network" />);
    finish("network");
    await userEvent.click(screen.getByTestId("retry"));
    expect(screen.queryByTestId("analysis-failure")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("stage")[0].dataset.status).toBe("running");
  });
});
