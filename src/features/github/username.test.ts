import { describe, expect, it } from "vitest";
import { parseGithubUsername } from "./username";

describe("parseGithubUsername", () => {
  it.each([
    ["octocat", "octocat"],
    ["  octocat  ", "octocat"],
    ["@octocat", "octocat"],
    ["github.com/octocat", "octocat"],
    ["https://github.com/octocat", "octocat"],
    ["https://www.github.com/octocat/", "octocat"],
    ["https://github.com/octocat?tab=repositories", "octocat"],
    ["vicent-io", "vicent-io"],
  ])("accepts %s because people paste usernames and profile URLs interchangeably", (input, username) => {
    expect(parseGithubUsername(input)).toEqual({ ok: true, username });
  });

  it.each([
    ["", "empty"],
    ["-octocat", "invalid"],
    ["octocat-", "invalid"],
    ["octo_cat", "invalid"],
    ["a".repeat(40), "invalid"],
    ["https://gitlab.com/octocat", "not-github"],
    ["https://github.com.evil.com/octocat", "not-github"],
    ["github.com/octocat/hello-world", "repository"],
  ])("rejects %s so the server never calls GitHub with input it cannot trust", (input, reason) => {
    expect(parseGithubUsername(input)).toEqual({ ok: false, reason });
  });
});
