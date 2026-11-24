export type UsernameResult =
  | { ok: true; username: string }
  | { ok: false; reason: "empty" | "invalid" | "not-github" | "repository" };

const USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
const GITHUB_HOSTS = new Set(["github.com", "www.github.com"]);

export function parseGithubUsername(input: string): UsernameResult {
  const value = input.trim();
  if (!value) return { ok: false, reason: "empty" };

  if (!value.includes("/") && !value.includes(".")) {
    return validate(value.replace(/^@/, ""));
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (!GITHUB_HOSTS.has(url.hostname.toLowerCase())) return { ok: false, reason: "not-github" };

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length > 1) return { ok: false, reason: "repository" };
  return validate(segments[0] ?? "");
}

function validate(username: string): UsernameResult {
  return USERNAME.test(username) ? { ok: true, username } : { ok: false, reason: "invalid" };
}
