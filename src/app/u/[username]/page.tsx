import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { ProfileView } from "@/components/profile/profile-view";
import { profileStaticParams, readProfile } from "@/lib/profiles/load";

export async function generateStaticParams() {
  return profileStaticParams();
}

async function getProfile(username: string) {
  "use cache";
  cacheLife("hours");
  return readProfile(username);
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
