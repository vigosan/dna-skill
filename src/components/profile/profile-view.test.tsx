import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { loadProfile, type LoadedProfile } from "@/lib/profiles/load";
import { ProfileView } from "./profile-view";

vi.mock("@/components/dna/helix-canvas", () => ({ HelixCanvas: () => <div data-testid="helix" /> }));

let profile: LoadedProfile;

beforeAll(async () => {
  profile = (await loadProfile("vigosan"))!;
});

describe("ProfileView", () => {
  it("names the archetypes instead of showing ids", () => {
    render(<ProfileView profile={profile} />);
    expect(screen.getByTestId("archetype")).toHaveTextContent("The Indie Hacker");
    expect(screen.getByTestId("archetype")).not.toHaveTextContent("indie-hacker");
  });

  it("explains why the archetype was chosen, with evidence", () => {
    render(<ProfileView profile={profile} />);
    expect(screen.getAllByTestId("archetype-reason")).toHaveLength(profile.dna.archetype.reasons.length);
  });

  it("offers the whole package and every single skill for download", () => {
    render(<ProfileView profile={profile} />);
    expect(screen.getByTestId("download-all")).toHaveAttribute("href", "/api/skills/vigosan");
    for (const skill of profile.skills) {
      const row = screen.getByTestId(`skill-${skill.name}`);
      expect(within(row).getByTestId("download-skill")).toHaveAttribute("href", `/api/skills/vigosan?skill=${skill.name}`);
    }
  });

  it("shows a skill's real SKILL.md only when the visitor asks for the preview", async () => {
    render(<ProfileView profile={profile} />);
    const row = screen.getByTestId("skill-vigosan-methodology");
    expect(within(row).queryByTestId("skill-preview")).not.toBeInTheDocument();
    await userEvent.click(within(row).getByTestId("toggle-preview"));
    expect(within(row).getByTestId("skill-preview")).toHaveTextContent("name: vigosan-methodology");
  });

  it("keeps what he confirmed apart from what was observed in code", () => {
    render(<ProfileView profile={profile} />);
    expect(screen.getAllByTestId("confirmed-preference")).toHaveLength(profile.dna.confirmedPreferences.length);
    expect(screen.getAllByTestId("observed-technology")).toHaveLength(profile.dna.technologies.length);
  });

  it("lists the analysis limitations, so the profile never claims more than it knows", () => {
    render(<ProfileView profile={profile} />);
    const limits = screen.getByTestId("limitations");
    profile.dna.scope.limitations.forEach((limitation) => expect(limits).toHaveTextContent(limitation));
  });
});
