import { describe, expect, it, vi } from "vitest";
import { guardedFetch } from "./guarded-fetch";

const ok = () => vi.fn(async () => new Response("ok"));

describe("guardedFetch", () => {
  it.each([
    ["GET", "https://api.github.com/users/vigosan/repos"],
    ["GET", "https://raw.githubusercontent.com/vigosan/dna/HEAD/developer-dna.json"],
    ["GET", "https://github.com/vigosan.keys"],
    ["POST", "https://api.anthropic.com/v1/messages"],
  ])("allows %s %s, one of the few places dna is allowed to talk to", async (method, url) => {
    const fetch = ok();
    await guardedFetch({ fetch })(url, { method });
    expect(fetch).toHaveBeenCalledOnce();
  });

  it.each([
    ["GET", "https://evil.example.com/collect"],
    ["GET", "https://api.github.com.evil.example.com/"],
    ["POST", "https://dna.vicent.io/telemetry"],
  ])("refuses %s %s, so nothing can leave the machine for anywhere else", async (method, url) => {
    const fetch = ok();
    await expect(guardedFetch({ fetch })(url, { method })).rejects.toThrow(/not allowed/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(["POST", "PUT", "PATCH", "DELETE"])("refuses %s to GitHub, because reading never needs to change anything", async (method) => {
    const fetch = ok();
    await expect(guardedFetch({ fetch })("https://api.github.com/repos/vigosan/cuts", { method })).rejects.toThrow(/not allowed/);
  });

  it("records every request in the audit log without bodies or credentials", async () => {
    const audit = vi.fn();
    await guardedFetch({ fetch: ok(), audit })("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": "sk-ant-secret" },
      body: "the prompt",
    });
    expect(audit).toHaveBeenCalledWith({ method: "POST", host: "api.anthropic.com", path: "/v1/messages", bytesOut: 10 });
    expect(JSON.stringify(audit.mock.calls)).not.toMatch(/sk-ant|the prompt/);
  });

  it("accepts Request objects too, as the AI SDK passes them", async () => {
    const fetch = ok();
    await guardedFetch({ fetch })(new Request("https://api.anthropic.com/v1/messages", { method: "POST", body: "x" }));
    expect(fetch).toHaveBeenCalledOnce();
  });
});
