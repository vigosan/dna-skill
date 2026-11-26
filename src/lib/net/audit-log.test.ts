import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fileAudit } from "./audit-log";

describe("fileAudit", () => {
  it("appends one JSON line per request with a timestamp, so anyone can check where dna talked to", () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "dna-audit-")), "nested", "audit.log");
    const audit = fileAudit(file, () => new Date("2026-11-26T12:00:00Z"));
    audit({ method: "GET", host: "api.github.com", path: "/users/vigosan/repos", bytesOut: 0 });
    audit({ method: "POST", host: "api.anthropic.com", path: "/v1/messages", bytesOut: 4200 });
    const lines = readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line));
    expect(lines).toEqual([
      { at: "2026-11-26T12:00:00.000Z", method: "GET", host: "api.github.com", path: "/users/vigosan/repos", bytesOut: 0 },
      { at: "2026-11-26T12:00:00.000Z", method: "POST", host: "api.anthropic.com", path: "/v1/messages", bytesOut: 4200 },
    ]);
  });
});
