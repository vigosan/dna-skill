import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { ProfileView } from "@/components/profile/profile-view";
import { getProfile } from "@/lib/profiles/cached";
import { profileStaticParams } from "@/lib/profiles/load";

export async function generateStaticParams() {
  return profileStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const result = await getProfile((await params).username);
  if (result.status !== "ok") return { robots: { index: false, follow: false } };
  const { profile } = result;
  const { displayName, githubUsername } = profile.dna.identity;
  return {
    title: `${displayName} (@${githubUsername}) — dna`,
    description: `Install how ${displayName} works: ${profile.skills.length} agent skills from their public code, their own rules and their answers.`,
  };
}

export default async function ProfilePage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const result = await getProfile(username);
  if (result.status === "missing") notFound();
  if (result.status === "unavailable") {
    return (
      <>
        <SiteHeader />
        <main className="flex flex-1 flex-col">
          <section data-testid="profile-unavailable" className="mx-auto w-full max-w-[1200px] px-4 py-24 sm:px-6 lg:px-10">
            <h1 className="text-4xl font-semibold tracking-[-0.03em]">GitHub isn&apos;t answering right now</h1>
            <p className="mt-4 text-[15px] text-muted">This profile lives in github.com/{username.toLowerCase()}/dna. Try again in a moment.</p>
          </section>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        {result.status === "ok" ? (
          <ProfileView profile={result.profile} />
        ) : (
          <section data-testid="invalid-profile" className="mx-auto w-full max-w-[1200px] px-4 py-24 sm:px-6 lg:px-10">
            <p className="font-mono text-sm text-muted">$ dna install {username.toLowerCase()}</p>
            <h1 className="mt-5 text-4xl font-semibold tracking-[-0.03em]">This profile can&apos;t be shown</h1>
            <p className="mt-4 max-w-[52ch] text-[15px] text-muted">
              github.com/{username.toLowerCase()}/dna didn&apos;t pass validation: {result.reason}.
            </p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
