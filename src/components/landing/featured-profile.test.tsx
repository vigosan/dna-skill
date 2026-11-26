import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FEATURED_PROFILE } from "@/config/featured-profile";
import { FeaturedProfile } from "./featured-profile";

describe("FeaturedProfile", () => {
  it("labels every rule with where it came from, so visitors can tell what the developer said from what we inferred", () => {
    render(<FeaturedProfile />);
    const rules = screen.getAllByTestId("profile-rule");
    expect(rules).toHaveLength(FEATURED_PROFILE.rules.length);
    rules.forEach((rule, i) => {
      const source = FEATURED_PROFILE.rules[i].source;
      const expected = source.kind === "confirmed" ? "confirmed" : `observed in ${source.repos} repos`;
      expect(within(rule).getByTestId("rule-source")).toHaveTextContent(expected);
    });
  });

  it("presents a real, consented profile rather than fictional data", () => {
    render(<FeaturedProfile />);
    expect(screen.getByTestId("featured-profile")).toHaveTextContent("@vigosan");
    expect(screen.queryByText(/fictional/i)).not.toBeInTheDocument();
  });

  it("shows only the public handle, so the home page never carries the developer's real name", () => {
    render(<FeaturedProfile />);
    expect(screen.getByTestId("featured-profile")).not.toHaveTextContent("Vicent Gozalbes");
  });

  it("links to the full profile so visitors can install it", () => {
    render(<FeaturedProfile />);
    expect(screen.getByTestId("featured-profile-link")).toHaveAttribute("href", "/@vigosan");
  });
});
