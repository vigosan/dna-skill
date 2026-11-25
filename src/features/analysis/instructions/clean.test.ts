import { describe, expect, it } from "vitest";
import { cleanInstructions } from "./clean";

describe("cleanInstructions", () => {
  it("drops blocks a framework wrote, because they are not the developer's own rules", () => {
    const text = [
      "<!-- BEGIN:nextjs-agent-rules -->",
      "# This is NOT the Next.js you know",
      "<!-- END:nextjs-agent-rules -->",
      "- Always write the failing test first",
    ].join("\n");
    expect(cleanInstructions(text).text).toBe("- Always write the failing test first");
  });

  it("drops lines that only import another file, since that file is read on its own", () => {
    expect(cleanInstructions("@AGENTS.md\n").text).toBe("");
  });

  it("caps very long files so one repository cannot crowd out the rest", () => {
    const { text, truncated } = cleanInstructions("x".repeat(20_000));
    expect(text).toHaveLength(16_384);
    expect(truncated).toBe(true);
  });

  it("redacts secrets as part of cleaning", () => {
    const { text, redactions } = cleanInstructions("Deploy with AKIAIOSFODNN7EXAMPLE");
    expect(text).toBe("Deploy with [redacted]");
    expect(redactions).toBe(1);
  });
});
