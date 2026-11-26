import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";
import { guardedFetch } from "@/lib/net/guarded-fetch";

export type ModelRole = "extract" | "synthesize";

const CLAUDE_API: Record<ModelRole, string> = {
  extract: "claude-haiku-5-5",
  synthesize: "claude-sonnet-5-5",
};

const CLAUDE_CODE: Record<ModelRole, string> = {
  extract: "haiku",
  synthesize: "sonnet",
};

const USD_PER_MILLION_TOKENS: Record<ModelRole, { input: number; output: number }> = {
  extract: { input: 0.1, output: 0.5 },
  synthesize: { input: 2, output: 10 },
};

export async function modelFor(
  role: ModelRole,
  { local = process.env.DNA_AI === "local", fetch = guardedFetch() }: { local?: boolean; fetch?: typeof globalThis.fetch } = {},
): Promise<LanguageModel> {
  if (!local) return createAnthropic({ fetch })(CLAUDE_API[role]);
  const { claudeCode } = await import("ai-sdk-provider-claude-code");
  return claudeCode(CLAUDE_CODE[role], { tools: [], persistSession: false });
}

export function estimateCostUsd(role: ModelRole, usage: { inputTokens: number; outputTokens: number }) {
  const price = USD_PER_MILLION_TOKENS[role];
  return (usage.inputTokens * price.input + usage.outputTokens * price.output) / 1_000_000;
}
