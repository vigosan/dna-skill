import { z } from "zod";

const Confidence = z.enum(["low", "medium", "high"]);

export const PublishedDna = z.object({
  schemaVersion: z.string(),
  dnaVersion: z.string(),
  createdAt: z.string(),
  identity: z.object({ githubUsername: z.string(), displayName: z.string() }),
  archetype: z.object({
    primary: z.string(),
    secondary: z.string().optional(),
    reasons: z.array(z.object({ criterion: z.string(), evidence: z.array(z.string()) })).min(1),
    overriddenByUser: z.boolean(),
  }),
  technologies: z.array(
    z.object({
      id: z.string(),
      repoCount: z.number().int(),
      confidence: Confidence,
      provenance: z.enum(["observed", "inferred", "confirmed", "generic"]),
    }),
  ),
  confirmedPreferences: z.array(z.object({ statement: z.string(), source: z.string() })),
  uncertainties: z.array(z.object({ topic: z.string(), suggestedQuestion: z.string() })),
  scope: z.object({
    reposConsidered: z.number().int(),
    reposAnalysed: z.number().int(),
    includesPrivate: z.boolean(),
    limitations: z.array(z.string()),
  }),
});

export const Manifest = z.object({
  profile: z.string(),
  dnaVersion: z.string(),
  generatedAt: z.string(),
  skills: z.array(
    z.object({
      name: z.string(),
      confidence: Confidence,
      layer: z.string().optional(),
      scope: z.string().optional(),
      sources: z.array(z.string()),
    }),
  ),
});

export interface Skill {
  name: string;
  description: string;
  content: string;
}

export interface Profile {
  dna: z.infer<typeof PublishedDna>;
  manifest: z.infer<typeof Manifest>;
  skills: Skill[];
}
