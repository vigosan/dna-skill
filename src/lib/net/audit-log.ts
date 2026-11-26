import { appendFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import type { AuditEntry } from "./guarded-fetch";

export function fileAudit(file: string, now: () => Date = () => new Date()) {
  mkdirSync(path.dirname(file), { recursive: true });
  return (entry: AuditEntry) => appendFileSync(file, `${JSON.stringify({ at: now().toISOString(), ...entry })}\n`);
}
