export const STAGES = [
  { id: "repositories", label: "Discovering repositories" },
  { id: "technologies", label: "Mapping technologies" },
  { id: "patterns", label: "Identifying engineering patterns" },
  { id: "skills", label: "Matching relevant skills" },
  { id: "dna", label: "Generating your Developer DNA" },
  { id: "generation", label: "Creating your personalized skills" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export type StageStatus = "pending" | "running" | "done" | "failed";
export type FailureReason = "not-found" | "empty" | "rate-limited" | "insufficient-evidence" | "network";

export interface Job {
  username: string;
  status: "running" | "done" | "failed";
  stages: { id: StageId; label: string; status: StageStatus }[];
  failure?: FailureReason;
}

export type JobEvent = { type: "stage-completed"; stage: StageId } | { type: "failed"; reason: FailureReason };

export function initialJob(username: string): Job {
  return {
    username,
    status: "running",
    stages: STAGES.map((stage, i) => ({ ...stage, status: i === 0 ? "running" : "pending" })),
  };
}

export function apply(job: Job, event: JobEvent): Job {
  if (job.status !== "running") return job;
  const running = job.stages.findIndex((stage) => stage.status === "running");

  if (event.type === "failed") {
    return {
      ...job,
      status: "failed",
      failure: event.reason,
      stages: job.stages.map((stage, i) => (i === running ? { ...stage, status: "failed" } : stage)),
    };
  }

  if (job.stages[running].id !== event.stage) return job;
  const stages = job.stages.map((stage, i): Job["stages"][number] => {
    if (i === running) return { ...stage, status: "done" };
    if (i === running + 1) return { ...stage, status: "running" };
    return stage;
  });
  return { ...job, stages, status: running === stages.length - 1 ? "done" : "running" };
}

export function progress(job: Job) {
  return job.stages.filter((stage) => stage.status === "done").length / job.stages.length;
}
