import { generateText } from "ai";
import { describe, expect, it, vi } from "vitest";
import { estimateCostUsd, modelFor } from "./models";

describe("modelFor", () => {
  it("uses the Claude API in production, so real analyses never depend on someone's subscription", async () => {
    const model = await modelFor("synthesize", { local: false });
    expect(typeof model !== "string" && model.provider).toMatch(/^anthropic/);
    expect(typeof model !== "string" && model.modelId).toBe("claude-sonnet-5-5");
  });

  it("uses Claude Code with the developer's own subscription when testing locally", async () => {
    const model = await modelFor("synthesize", { local: true });
    expect(typeof model !== "string" && model.provider).toBe("claude-code");
  });
});

describe("Claude API calls", () => {
  it("go through the fetch they are given, so the network guard and audit log see every call", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    const fetch = vi.fn(async () => new Response("{}", { status: 500 }));
    const model = await modelFor("extract", { local: false, fetch });
    await generateText({ model, prompt: "hi", maxRetries: 0 }).catch(() => undefined);
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe("https://api.anthropic.com/v1/messages");
    vi.unstubAllEnvs();
  });
});

describe("estimateCostUsd", () => {
  it("prices a call from its tokens, so every analysis has a cost we can cap", () => {
    expect(estimateCostUsd("synthesize", { inputTokens: 1_000_000, outputTokens: 100_000 })).toBeCloseTo(3);
  });
});
