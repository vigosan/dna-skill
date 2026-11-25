import { redactSecrets } from "@/features/security/secrets";

const MAX_CHARS = 16_384;
const GENERATED_BLOCK = /<!--\s*BEGIN:([\w-]+)\s*-->[\s\S]*?<!--\s*END:\1\s*-->/g;
const IMPORT_LINE = /^\s*@[\w./-]+\s*$/gm;

export function cleanInstructions(input: string) {
  const stripped = input.replace(GENERATED_BLOCK, "").replace(IMPORT_LINE, "").trim();
  const { text, redactions } = redactSecrets(stripped);
  return { text: text.slice(0, MAX_CHARS), truncated: text.length > MAX_CHARS, redactions };
}
