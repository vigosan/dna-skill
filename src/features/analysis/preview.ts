import { parseGithubUsername } from "@/features/github/username";
import { STAGES, type FailureReason, type JobEvent } from "./job";

export const SCENARIOS = ["success", "not-found", "empty", "rate-limited", "insufficient-evidence", "network"] as const;
export type Scenario = (typeof SCENARIOS)[number];

const PREVIEW_PREFIX = "preview-";

const STAGE_DURATIONS_MS = [1400, 1200, 2200, 1100, 1300, 1600];

const FAILURES: Record<Exclude<Scenario, "success">, { reason: FailureReason; atStage: number }> = {
  "not-found": { reason: "not-found", atStage: 0 },
  empty: { reason: "empty", atStage: 0 },
  "rate-limited": { reason: "rate-limited", atStage: 1 },
  "insufficient-evidence": { reason: "insufficient-evidence", atStage: 2 },
  network: { reason: "network", atStage: 3 },
};

export function parseScenario(value: string | null): Scenario {
  return SCENARIOS.find((scenario) => scenario === value) ?? "success";
}

export function previewTimeline(scenario: Scenario): { at: number; event: JobEvent }[] {
  const failure = scenario === "success" ? null : FAILURES[scenario];
  const steps: { at: number; event: JobEvent }[] = [];
  let at = 0;

  for (const [i, stage] of STAGES.entries()) {
    at += STAGE_DURATIONS_MS[i];
    if (failure?.atStage === i) {
      steps.push({ at, event: { type: "failed", reason: failure.reason } });
      return steps;
    }
    steps.push({ at, event: { type: "stage-completed", stage: stage.id } });
  }
  return steps;
}

export function playPreview(scenario: Scenario, onEvent: (event: JobEvent) => void) {
  const timers = previewTimeline(scenario).map((step) => setTimeout(() => onEvent(step.event), step.at));
  return () => timers.forEach(clearTimeout);
}

export function previewJobId(username: string) {
  return `${PREVIEW_PREFIX}${username}`;
}

export function parsePreviewJobId(jobId: string): string | null {
  if (!jobId.startsWith(PREVIEW_PREFIX)) return null;
  const result = parseGithubUsername(jobId.slice(PREVIEW_PREFIX.length));
  return result.ok ? result.username : null;
}
