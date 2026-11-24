import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AnalyzeForm } from "./analyze-form";

async function submit(value: string) {
  render(<AnalyzeForm />);
  if (value) await userEvent.type(screen.getByTestId("analyze-input"), value);
  await userEvent.click(screen.getByTestId("analyze-submit"));
}

describe("AnalyzeForm", () => {
  it.each([
    ["", "Enter a GitHub username or profile URL."],
    ["octo_cat", "That doesn't look like a valid GitHub username."],
    ["gitlab.com/octocat", "Only github.com profiles are supported."],
    ["github.com/octocat/hello-world", "That's a repository. Enter a profile URL or username instead."],
  ])("explains why %j cannot be analysed so the visitor can fix it", async (value, message) => {
    await submit(value);
    expect(screen.getByTestId("analyze-error")).toHaveTextContent(message);
    expect(screen.getByTestId("analyze-input")).toHaveAttribute("aria-invalid", "true");
  });

  it("says plainly that live analysis is not open yet instead of faking a result", async () => {
    await submit("https://github.com/octocat");
    expect(screen.getByTestId("analyze-status")).toHaveTextContent("@octocat");
    expect(screen.getByTestId("analyze-status")).toHaveTextContent(/not open yet/i);
    expect(screen.queryByTestId("analyze-error")).not.toBeInTheDocument();
  });
});
