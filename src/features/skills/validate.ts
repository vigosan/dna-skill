const MAX_LINES = 500;
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DESCRIBES_PERSON = /^(this|the)\s+(developer|user|person|engineer|author)\b|^(he|she|they|his|her|their)\b/i;

export interface SkillFile {
  dir: string;
  content: string;
}

export function validateSkill({ dir, content }: SkillFile) {
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(content)?.[1] ?? "";
  const field = (key: string) => new RegExp(`^${key}:\\s*(.*)$`, "m").exec(frontmatter)?.[1]?.trim() ?? "";
  const name = field("name");
  const description = field("description");
  const problems: string[] = [];

  if (name.length < 1 || name.length > 64 || !NAME.test(name)) problems.push("name must be 1-64 lowercase letters, digits and single hyphens");
  if (name !== dir) problems.push("name must equal the directory name");
  if (description.length < 1 || description.length > 1024) problems.push("description must be 1-1024 characters");
  if (/^allowed-tools:/m.test(frontmatter)) problems.push("allowed-tools is never emitted");
  if (content.split("\n").length >= MAX_LINES) problems.push(`SKILL.md must be under ${MAX_LINES} lines`);

  return problems;
}

export function isImperative(line: string) {
  const text = line.trim();
  if (DESCRIBES_PERSON.test(text)) return false;
  const first = /^[A-Za-z]+/.exec(text)?.[0] ?? "";
  return !(/^[A-Z][a-z]+s$/.test(first) && !/(ss|us)$/.test(first));
}
