import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnalysisView } from "@/components/analysis/analysis-view";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { parsePreviewJobId, parseScenario } from "@/features/analysis/preview";
import { listProfiles } from "@/lib/profiles/load";

export const metadata: Metadata = {
  title: "dna — Reading your DNA",
  robots: { index: false, follow: false },
};

export default function AnalysisPage({ params, searchParams }: PageProps<"/analysis/[jobId]">) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Suspense fallback={null}>
          <Analysis params={params} searchParams={searchParams} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Analysis({ params, searchParams }: PageProps<"/analysis/[jobId]">) {
  const { jobId } = await params;
  const { scenario } = await searchParams;
  const username = parsePreviewJobId(jobId);
  if (!username) notFound();
  const published = (await listProfiles().catch((): string[] => [])).includes(username.toLowerCase());
  return (
    <AnalysisView
      username={username}
      scenario={parseScenario(typeof scenario === "string" ? scenario : null)}
      profileUrl={published ? `/@${username}` : undefined}
    />
  );
}
