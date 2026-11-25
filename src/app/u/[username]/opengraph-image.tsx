import { ImageResponse } from "next/og";
import { archetypeName } from "@/features/archetypes/catalog";
import { helixFromDna } from "@/features/helix/from-dna";
import { listProfiles, loadProfile } from "@/features/profiles/load";
import { ProfileCard, cardFonts } from "@/features/social-cards/profile-card";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Developer DNA card";

export async function generateStaticParams() {
  return (await listProfiles()).map((username) => ({ username }));
}

export async function renderProfileCard(username: string, { width, height }: { width: number; height: number }) {
  const profile = await loadProfile(username);
  if (!profile) return new Response("Not found", { status: 404 });
  const { dna, skills } = profile;
  const archetypes = [dna.archetype.primary, dna.archetype.secondary].filter((id): id is string => Boolean(id)).map(archetypeName);

  return new ImageResponse(
    (
      <ProfileCard
        width={width}
        height={height}
        data={{
          name: dna.identity.displayName,
          username,
          archetypes,
          skills: skills.length,
          reposAnalysed: dna.scope.reposAnalysed,
          helix: helixFromDna(dna),
        }}
      />
    ),
    { width, height, fonts: await cardFonts() },
  );
}

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  return renderProfileCard((await params).username, size);
}
