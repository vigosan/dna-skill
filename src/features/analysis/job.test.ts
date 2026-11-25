import { describe, expect, it } from "vitest";
import { STAGES, apply, initialJob, progress } from "./job";

describe("analysis job", () => {
  it("starts with the first stage running and the rest pending, so the screen always shows where it is", () => {
    const job = initialJob("octocat");
    expect(job.status).toBe("running");
    expect(job.stages.map((s) => s.status)).toEqual(["running", ...STAGES.slice(1).map(() => "pending")]);
  });

  it("moves to the next stage only when the current one completes", () => {
    const job = apply(initialJob("octocat"), { type: "stage-completed", stage: STAGES[0].id });
    expect(job.stages[0].status).toBe("done");
    expect(job.stages[1].status).toBe("running");
    expect(job.stages[2].status).toBe("pending");
  });

  it("ignores a completion for a stage that isn't running, so out-of-order events can't fake progress", () => {
    const job = apply(initialJob("octocat"), { type: "stage-completed", stage: STAGES[2].id });
    expect(job).toEqual(initialJob("octocat"));
  });

  it("finishes when the last stage completes", () => {
    const job = STAGES.reduce((current, stage) => apply(current, { type: "stage-completed", stage: stage.id }), initialJob("octocat"));
    expect(job.status).toBe("done");
    expect(progress(job)).toBe(1);
  });

  it("marks the running stage as failed and keeps the reason, so the visitor sees exactly what broke", () => {
    const started = apply(initialJob("octocat"), { type: "stage-completed", stage: STAGES[0].id });
    const job = apply(started, { type: "failed", reason: "rate-limited" });
    expect(job.status).toBe("failed");
    expect(job.failure).toBe("rate-limited");
    expect(job.stages[1].status).toBe("failed");
    expect(job.stages[2].status).toBe("pending");
  });

  it("reports progress as the share of completed stages, never a made-up percentage", () => {
    const job = apply(initialJob("octocat"), { type: "stage-completed", stage: STAGES[0].id });
    expect(progress(job)).toBe(1 / STAGES.length);
  });
});
