import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommandLine } from "./command-line";

describe("CommandLine", () => {
  it("shows the command as a terminal line with what it is for", () => {
    render(<CommandLine comment="create your DNA from your machine" command="npx dna-skill" soon />);
    expect(screen.getByTestId("command")).toHaveTextContent("npx dna-skill");
    expect(screen.getByText("# create your DNA from your machine")).toBeInTheDocument();
  });

  it("copies the exact command, so it can be pasted into a terminal", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText");
    render(<CommandLine comment="x" command="npx dna-skill" />);
    await user.click(screen.getByTestId("copy-command"));
    expect(writeText).toHaveBeenCalledWith("npx dna-skill");
    expect(screen.getByTestId("copy-command")).toHaveTextContent("copied");
  });

  it("shows a command that isn't live yet as a plain line without a copy button, so nobody runs it expecting it to work", () => {
    render(<CommandLine comment="x" command="npx dna-skill" soon />);
    expect(screen.getByTestId("command-preview")).toHaveTextContent("npx dna-skill");
    expect(screen.queryByTestId("copy-command")).not.toBeInTheDocument();
  });
});
