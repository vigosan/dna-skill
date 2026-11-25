import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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

  it("confirms which account it is opening, so the visitor knows the input was understood", async () => {
    await submit("https://github.com/octocat");
    expect(screen.getByTestId("analyze-status")).toHaveTextContent("@octocat");
    expect(screen.getByTestId("analyze-status")).toHaveTextContent(/opening/i);
    expect(screen.queryByTestId("analyze-error")).not.toBeInTheDocument();
  });

  it("reports every keystroke so the helix can spell the username as it is typed", async () => {
    const onValueChange = vi.fn();
    render(<AnalyzeForm onValueChange={onValueChange} />);
    await userEvent.type(screen.getByTestId("analyze-input"), "oct");
    expect(onValueChange).toHaveBeenLastCalledWith("oct");
  });

  it("announces a valid reveal so the helix can dissolve and reassemble", async () => {
    const onReveal = vi.fn();
    render(<AnalyzeForm onReveal={onReveal} />);
    await userEvent.type(screen.getByTestId("analyze-input"), "github.com/octocat");
    await userEvent.click(screen.getByTestId("analyze-submit"));
    expect(onReveal).toHaveBeenCalledWith("octocat");
  });

  it("does not announce a reveal for invalid input", async () => {
    const onReveal = vi.fn();
    render(<AnalyzeForm onReveal={onReveal} />);
    await userEvent.type(screen.getByTestId("analyze-input"), "octo_cat");
    await userEvent.click(screen.getByTestId("analyze-submit"));
    expect(onReveal).not.toHaveBeenCalled();
  });
});
