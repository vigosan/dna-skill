import { describe, expect, it } from "vitest";
import type { RepositorySnapshot } from "../snapshot";
import { aggregateTechnologies, detectTechnologies } from "./technologies";

const snapshot = (name: string, overrides: Partial<RepositorySnapshot> = {}): RepositorySnapshot => ({
  name,
  fork: false,
  archived: false,
  pushedAt: "2026-10-01T00:00:00Z",
  size: 100,
  paths: [],
  packages: [],
  ...overrides,
});

describe("detectTechnologies", () => {
  it("reads dependencies from every package.json, so monorepo apps count too", () => {
    const repo = snapshot("mono", {
      packages: [
        { path: "package.json", dependencies: ["typescript"] },
        { path: "apps/web/package.json", dependencies: ["next", "react", "@tanstack/react-query"] },
      ],
    });
    expect(detectTechnologies(repo)).toEqual(expect.arrayContaining(["typescript", "nextjs", "react", "tanstack-query"]));
  });

  it("recognises a tool by any of its packages, like Tailwind through its Vite plugin", () => {
    const repo = snapshot("site", { packages: [{ path: "package.json", dependencies: ["@tailwindcss/vite"] }] });
    expect(detectTechnologies(repo)).toContain("tailwindcss");
  });

  it("detects technologies that leave files instead of dependencies", () => {
    const repo = snapshot("native", { paths: [".github/workflows/release.yml", "Sources/App/main.swift", "src/engine.cpp"] });
    expect(detectTechnologies(repo)).toEqual(expect.arrayContaining(["github-actions", "swift", "cpp"]));
  });

  it("does not mistake a lookalike package for the real tool", () => {
    const repo = snapshot("lookalike", { packages: [{ path: "package.json", dependencies: ["react-native-reanimated", "next-auth"] }] });
    expect(detectTechnologies(repo)).not.toContain("react");
    expect(detectTechnologies(repo)).not.toContain("nextjs");
  });

  it("lists each technology once per repository, however many signals it has", () => {
    const repo = snapshot("ts", {
      paths: ["tsconfig.json", "apps/web/tsconfig.json"],
      packages: [{ path: "package.json", dependencies: ["typescript"] }],
    });
    expect(detectTechnologies(repo).filter((id) => id === "typescript")).toHaveLength(1);
  });
});

describe("aggregateTechnologies", () => {
  const repos = [
    snapshot("a", { packages: [{ path: "package.json", dependencies: ["react", "vitest"] }] }),
    snapshot("b", { packages: [{ path: "package.json", dependencies: ["react", "vitest"] }] }),
    snapshot("c", { packages: [{ path: "package.json", dependencies: ["react", "electron"] }] }),
  ];

  it("counts the repositories behind each technology, because counts are the only numbers we show", () => {
    const technologies = aggregateTechnologies(repos);
    expect(technologies.map(({ id, repoCount }) => [id, repoCount])).toEqual([
      ["react", 3],
      ["vitest", 2],
      ["electron", 1],
    ]);
  });

  it("derives confidence from those counts instead of guessing it", () => {
    const confidence = Object.fromEntries(aggregateTechnologies(repos).map(({ id, confidence }) => [id, confidence]));
    expect(confidence).toEqual({ react: "high", vitest: "medium", electron: "low" });
  });

  it("marks everything as observed and keeps the repositories as evidence", () => {
    const react = aggregateTechnologies(repos).find(({ id }) => id === "react")!;
    expect(react.provenance).toBe("observed");
    expect(react.repos).toEqual(["a", "b", "c"]);
  });
});
