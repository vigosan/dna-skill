import { afterEach, describe, expect, it, vi } from "vitest";
import { STAGES, apply, initialJob, type JobEvent } from "./job";
import { SCENARIOS, parsePreviewJobId, parseScenario, playPreview, previewJobId, previewTimeline } from "./preview";

const replay = (events: JobEvent[]) => events.reduce(apply, initialJob("octocat"));

afterEach(() => {
  vi.useRealTimers();
});

describe("previewTimeline", () => {
  it("walks through every stage in order on the happy path", () => {
    const job = replay(previewTimeline("success").map((step) => step.event));
    expect(job.status).toBe("done");
  });

  it.each([
    ["not-found", "not-found", 0],
    ["empty", "empty", 0],
    ["rate-limited", "rate-limited", 1],
    ["insufficient-evidence", "insufficient-evidence", 2],
    ["network", "network", 3],
  ] as const)("fails the %s scenario at the stage where that problem would really surface", (scenario, reason, stageIndex) => {
    const job = replay(previewTimeline(scenario).map((step) => step.event));
    expect(job.status).toBe("failed");
    expect(job.failure).toBe(reason);
    expect(job.stages[stageIndex].status).toBe("failed");
    expect(job.stages[stageIndex].id).toBe(STAGES[stageIndex].id);
  });
});

describe("parseScenario", () => {
  it("accepts every known scenario so each state can be reviewed", () => {
    SCENARIOS.forEach((scenario) => expect(parseScenario(scenario)).toBe(scenario));
  });

  it("falls back to the happy path for anything else", () => {
    expect(parseScenario(null)).toBe("success");
    expect(parseScenario("nonsense")).toBe("success");
  });
});

describe("playPreview", () => {
  it("emits events over time instead of all at once, and stops when cancelled", () => {
    vi.useFakeTimers();
    const events: JobEvent[] = [];
    const stop = playPreview("success", (event) => events.push(event));
    expect(events).toHaveLength(0);
    vi.advanceTimersByTime(previewTimeline("success")[0].at);
    expect(events).toHaveLength(1);
    stop();
    vi.runAllTimers();
    expect(events).toHaveLength(1);
  });
});

describe("preview job ids", () => {
  it("round-trips a username so the preview URL names who is being read", () => {
    expect(parsePreviewJobId(previewJobId("octocat"))).toBe("octocat");
  });

  it("rejects ids that aren't previews or carry an invalid username, so the route can 404", () => {
    expect(parsePreviewJobId("job_123")).toBeNull();
    expect(parsePreviewJobId("preview-octo_cat")).toBeNull();
    expect(parsePreviewJobId("preview-")).toBeNull();
  });
});
