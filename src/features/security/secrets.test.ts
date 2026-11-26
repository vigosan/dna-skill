import { describe, expect, it } from "vitest";
import { redactSecrets } from "./secrets";

const corpus = {
  aws: "AKIAIOSFODNN7EXAMPLE",
  github: `ghp_${"a1B2".repeat(9)}`,
  githubFineGrained: `github_pat_${"x9".repeat(30)}`,
  stripe: `sk_live_${"4eC39HqLyjWDarjtT1zdp7dc".repeat(1)}`,
  openai: `sk-proj-${"Ab3".repeat(12)}`,
  anthropic: `sk-ant-api03-${"Zz9_".repeat(10)}`,
};

describe("redactSecrets", () => {
  it.each(Object.entries(corpus))("removes %s keys before any text leaves for an AI provider", (_, secret) => {
    const { text, redactions } = redactSecrets(`Use this key: ${secret} for deploys`);
    expect(text).not.toContain(secret);
    expect(text).toContain("[redacted]");
    expect(redactions).toBe(1);
  });

  it("removes whole private key blocks", () => {
    const pem = "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA\nabc\n-----END RSA PRIVATE KEY-----";
    const { text } = redactSecrets(`before\n${pem}\nafter`);
    expect(text).toBe("before\n[redacted]\nafter");
  });

  it("removes values of secret-looking environment lines but keeps the variable name, which is useful context", () => {
    const { text } = redactSecrets("DATABASE_PASSWORD=hunter2hunter2\nAPI_TOKEN: 'abcd1234efgh'");
    expect(text).toBe("DATABASE_PASSWORD=[redacted]\nAPI_TOKEN: '[redacted]'");
  });

  it("leaves ordinary instructions untouched, so the rules still read naturally", () => {
    const rules = "- Never commit secrets\n- Set API_TOKEN in .env.local\n- Run pnpm test before pushing";
    expect(redactSecrets(rules)).toEqual({ text: rules, redactions: 0 });
  });

  it("doesn't let an empty secret line swallow the next line, so real instructions are never redacted by mistake", () => {
    const text = "AUTH_SECRET=\nNEXT_PUBLIC_APP_URL=http://localhost:3000";
    expect(redactSecrets(text)).toEqual({ text, redactions: 0 });
  });
});
