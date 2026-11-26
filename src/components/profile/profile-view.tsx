import Link from "next/link";
import { HelixCanvas } from "@/components/dna/helix-canvas";
import { archetypeName } from "@/features/archetypes/catalog";
import { helixFromDna } from "@/features/helix/from-dna";
import type { LoadedProfile } from "@/lib/profiles/load";
import { SkillRow } from "./skill-row";

const TECHNOLOGY_NAMES: Record<string, string> = {
  typescript: "TypeScript",
  react: "React",
  tailwindcss: "Tailwind CSS",
  nextjs: "Next.js",
  vitest: "Vitest",
  "tanstack-query": "TanStack Query",
  expo: "Expo",
  "github-actions": "GitHub Actions",
  swift: "Swift",
  electron: "Electron",
};

export function ProfileView({ profile }: { profile: LoadedProfile }) {
  const { dna, manifest, skills } = profile;
  const username = dna.identity.githubUsername;
  const helix = helixFromDna(dna);
  const archetypes = [dna.archetype.primary, dna.archetype.secondary].filter(Boolean).map((id) => archetypeName(id!));

  return (
    <>
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:px-10">
        <div>
          <p className="font-mono text-sm text-muted">$ dna install {username}</p>
          <h1 className="mt-5 text-5xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-[64px]">
            {dna.identity.displayName}
          </h1>
          <p className="mt-2 font-mono text-sm text-muted">@{username}</p>
          <p data-testid="publisher" className="mt-1 font-mono text-xs text-muted">
            published by @{username}
          </p>
          {profile.edited && (
            <p data-testid="edited-note" className="mt-1 font-mono text-xs text-muted">
              edited since dna generated it
            </p>
          )}
          <p data-testid="archetype" className="mt-8 text-xl">
            {archetypes.join(" · ")}
          </p>
          <ul className="mt-4 space-y-3">
            {dna.archetype.reasons.map((reason) => (
              <li key={reason.criterion} data-testid="archetype-reason" className="text-[15px]">
                <p className="text-muted">{reason.criterion}</p>
                <p className="mt-0.5 font-mono text-xs text-muted/80">{reason.evidence.join(" · ")}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a
              data-testid="download-all"
              href={`/api/skills/${username}`}
              className="inline-flex h-11 items-center rounded-[4px] bg-accent px-5 text-sm font-medium text-accent-fg transition-[opacity,scale] duration-150 ease-(--ease-out) hover:opacity-90 active:scale-[0.97]"
            >
              Download {skills.length} skills
            </a>
            <a href="#install" className="text-sm text-text underline-offset-4 hover:underline">
              How to install
            </a>
          </div>
        </div>
        <figure className="order-first mx-auto w-full max-w-[200px] lg:order-none lg:max-w-[380px]">
          <HelixCanvas
            seed={helix.seed}
            bases={helix.bases}
            human={helix.human}
            label={`DNA helix drawn from @${username}'s DNA; the human strand is still pending`}
            className="aspect-[15/16] w-full"
          />
          <figcaption data-testid="helix-legend" className="mt-2 text-center font-mono text-xs text-muted">
            technical strand · human strand pending
          </figcaption>
        </figure>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10">
        <h2 className="font-mono text-xs text-muted">skills</h2>
        <ul className="mt-2 divide-y divide-border">
          {skills.map((skill) => {
            const entry = manifest.skills.find((candidate) => candidate.name === skill.name);
            const tag = [entry?.confidence && `${entry.confidence} confidence`, entry?.layer, entry?.scope]
              .filter(Boolean)
              .join(" · ");
            return (
              <SkillRow
                key={skill.name}
                username={username}
                name={skill.name}
                description={skill.description}
                tag={tag}
                content={skill.content}
              />
            );
          })}
        </ul>
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
        <div>
          <h2 className="font-mono text-xs text-muted">confirmed by {username}</h2>
          <ul className="mt-2 divide-y divide-border">
            {dna.confirmedPreferences.map((preference) => (
              <li key={preference.statement} data-testid="confirmed-preference" className="py-3 text-[15px]">
                {preference.statement}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-mono text-xs text-muted">observed in public repositories</h2>
          <ul className="mt-2 divide-y divide-border">
            {dna.technologies.map((technology) => (
              <li
                key={technology.id}
                data-testid="observed-technology"
                className="flex items-baseline justify-between gap-6 py-3 text-[15px]"
              >
                <span>{TECHNOLOGY_NAMES[technology.id] ?? technology.id}</span>
                <span className="font-mono text-xs text-muted">
                  {technology.repoCount} {technology.repoCount === 1 ? "repo" : "repos"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="install" className="mx-auto w-full max-w-[1200px] scroll-mt-8 px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-mono text-xs text-muted">install in claude code</h2>
            <pre className="mt-4 overflow-x-auto rounded-card border border-border bg-surface p-5 font-mono text-[13px]">
              <code>unzip dna-{username}-skills.zip{"\n"}cp -R dna-skills/{username}-* ~/.claude/skills/</code>
            </pre>
          </div>
          <div data-testid="limitations">
            <h2 className="font-mono text-xs text-muted">what this profile doesn&apos;t know</h2>
            <ul className="mt-4 space-y-2 text-[15px] text-muted">
              {dna.scope.limitations.map((limitation) => (
                <li key={limitation}>{limitation}</li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-xs text-muted">
              DNA v{dna.dnaVersion} · {manifest.generatedAt} · {dna.scope.reposAnalysed} of {dna.scope.reposConsidered}{" "}
              repositories · {dna.scope.includesPrivate ? "includes private" : "public only"}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-6 lg:px-10">
        <Link href="/" className="text-2xl font-semibold tracking-[-0.02em] underline-offset-8 hover:underline">
          Discover your own DNA →
        </Link>
      </section>
    </>
  );
}
