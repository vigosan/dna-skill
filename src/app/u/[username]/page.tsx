import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { ProfileView } from "@/components/profile/profile-view";
import { listProfiles, loadProfile } from "@/features/profiles/load";

export async function generateStaticParams() {
  return (await listProfiles()).map((username) => ({ username }));
}

async function getProfile(username: string) {
  "use cache";
  cacheLife("max");
  return loadProfile(username);
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  if (!profile) return {};
  const { displayName, githubUsername } = profile.dna.identity;
  return {
    title: `${displayName} (@${githubUsername}) — dna`,
    description: `Install how ${displayName} works: ${profile.skills.length} agent skills from his public code, his own rules and his answers.`,
  };
}

export default async function ProfilePage({ params }: PageProps<"/u/[username]">) {
  const profile = await getProfile((await params).username);
  if (!profile) notFound();

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <ProfileView profile={profile} />
      </main>
      <SiteFooter />
    </>
  );
}
