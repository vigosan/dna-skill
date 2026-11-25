export interface RepositorySummary {
  name: string;
  fork: boolean;
  archived: boolean;
  pushedAt: string;
  size: number;
}

export interface PackageManifest {
  path: string;
  dependencies: string[];
}

export interface RepositorySnapshot extends RepositorySummary {
  paths: string[];
  truncated?: boolean;
  packages: PackageManifest[];
}

export interface InstructionFile {
  repo: string;
  path: string;
  scope: "global" | "project";
  text: string;
  truncated: boolean;
  redactions: number;
}

export interface AccountSnapshot {
  username: string;
  collectedAt: string;
  repositories: RepositorySummary[];
  excluded: { repo: string; reason: string }[];
  snapshots: RepositorySnapshot[];
  instructions: InstructionFile[];
}
