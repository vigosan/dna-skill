import Link from "next/link";
import { FEATURED_PROFILE as profile, type RuleSource } from "@/config/featured-profile";

function sourceLabel(source: RuleSource) {
  return source.kind === "confirmed" ? "confirmed" : `observed in ${source.repos} repos`;
}

export function FeaturedProfile() {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10">
      <div data-testid="featured-profile" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="font-mono text-xs text-muted">$ dna install {profile.username}</p>
          <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
            {profile.name}, installable.
          </h2>
          <p className="mt-1 font-mono text-sm text-muted">@{profile.username}</p>
          <p className="mt-4 max-w-[40ch] text-muted">
            {profile.skills.length} skills from his public repos, the rules he already wrote for his agents, and eight
            questions.
          </p>
          <Link
            href={`/@${profile.username}`}
            data-testid="featured-profile-link"
            className="mt-6 inline-block text-sm text-text underline-offset-4 hover:underline"
          >
            See the profile and install →
          </Link>
        </div>
        <ul className="divide-y divide-border">
          {profile.rules.map((rule) => (
            <li key={rule.text} data-testid="profile-rule" className="flex items-baseline justify-between gap-6 py-3">
              <span className="text-[15px]">{rule.text}</span>
              <span data-testid="rule-source" className="shrink-0 font-mono text-xs text-muted">
                {sourceLabel(rule.source)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
