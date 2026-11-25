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
  packages: PackageManifest[];
}

export interface AccountSnapshot {
  username: string;
  collectedAt: string;
  repositories: RepositorySummary[];
  snapshots: RepositorySnapshot[];
}
