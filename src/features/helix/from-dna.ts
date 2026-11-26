import { createHash } from "node:crypto";
import { ARCHETYPES } from "@/features/archetypes/catalog";
import type { PublishedDna } from "@/features/profiles/schema";
import type { z } from "zod";

type Dna = z.infer<typeof PublishedDna>;

const BASES = ["A", "C", "G", "T"];
const RUNGS = 22;
const TOP_TECHNOLOGIES = 4;
const ARCHETYPE_IDS = Object.keys(ARCHETYPES);

export interface DnaHelix {
  seed: string;
  bases: string[];
  human: "pending";
}

export function helixFromDna(dna: Dna): DnaHelix {
  const seed = sha256(canonical({ ...dna, createdAt: undefined }));

  const genes = [
    ...twoBases(archetypeIndex(dna.archetype.primary)),
    ...twoBases(archetypeIndex(dna.archetype.secondary ?? dna.archetype.primary)),
    ...topTechnologies(dna).flatMap((id) => twoBases(parseInt(sha256(id).slice(0, 2), 16) % 16)),
  ];
  const personal = Buffer.from(seed, "hex");
  const bases = Array.from({ length: RUNGS }, (_, rung) => {
    if (rung < genes.length) return genes[rung];
    const bit = (rung - genes.length) * 2;
    return BASES[(personal[bit >> 3] >> (6 - (bit & 7))) & 3];
  });

  return { seed, bases, human: "pending" };
}

function topTechnologies(dna: Dna) {
  return [...dna.technologies]
    .sort((a, b) => b.repoCount - a.repoCount || a.id.localeCompare(b.id))
    .slice(0, TOP_TECHNOLOGIES)
    .map((technology) => technology.id);
}

function archetypeIndex(id: string) {
  const index = ARCHETYPE_IDS.indexOf(id);
  return index === -1 ? ARCHETYPE_IDS.indexOf("full-stack-explorer") : index;
}

function twoBases(value: number) {
  return [BASES[(value >> 2) & 3], BASES[value & 3]];
}

function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .filter((key) => (value as Record<string, unknown>)[key] !== undefined)
      .map((key) => `${JSON.stringify(key)}:${canonical((value as Record<string, unknown>)[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}
