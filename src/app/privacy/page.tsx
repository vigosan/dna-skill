import type { Metadata } from "next";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { SOURCE_URL, sourceFile } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy — dna",
  description: "dna runs on your machine, reads only what it needs, talks to three places and shows you everything before it leaves.",
};

const GUARANTEES = [
  {
    title: "Open source",
    body: "Every line that reads your data is public. npm builds are published with provenance, so the package matches this code.",
    source: "README.md",
  },
  {
    title: "Runs on your machine",
    body: "With npx getdna nothing passes through our servers. There is no telemetry.",
    source: "src/lib/net/guarded-fetch.ts",
  },
  {
    title: "Three destinations, nothing else",
    body: "GitHub to read, Anthropic with your own key, and your own dna repo when you publish. Any other address is refused in code.",
    source: "src/lib/net/guarded-fetch.ts",
  },
  {
    title: "Read-only",
    body: "Requests to GitHub can only read. The single exception will be publishing to your own github.com/you/dna, after you confirm.",
    source: "src/lib/net/guarded-fetch.ts",
  },
  {
    title: "A short list of files",
    body: "Manifests, file names and the instructions you wrote for your agents. Not your source code.",
    source: "src/lib/github/collect.ts",
  },
  {
    title: "Secrets removed first",
    body: "Keys, tokens and private keys are redacted before anything is stored or sent to the AI.",
    source: "src/features/security/secrets.ts",
  },
  {
    title: "You see what leaves before it leaves",
    body: "Before calling the AI, dna lists the files and shows the exact text it will send, and waits for your yes. --dry-run shows it without sending anything.",
    source: "scripts/read-dna.mts",
  },
  {
    title: "Every request is logged",
    body: "Each request is appended to ~/.dna/audit.log: where, what and when. Never bodies or credentials.",
    source: "src/lib/net/audit-log.ts",
  },
  {
    title: "Private stays private",
    body: "Anything learnt from private repositories or local files stays on your machine unless you pick it before publishing. Delete your dna repo and your profile is gone.",
    source: "docs/SECURITY.md",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-16 sm:px-6 lg:px-10">
        <p className="font-mono text-sm text-muted">$ dna --privacy</p>
        <h1 className="mt-5 max-w-[16ch] text-5xl leading-[1.02] font-semibold tracking-[-0.03em]">Your code stays yours.</h1>
        <p className="mt-5 max-w-[56ch] text-lg text-muted">
          You shouldn&apos;t have to trust us. Each promise below links to the code that keeps it, in the{" "}
          <a href={SOURCE_URL} className="text-text underline-offset-4 hover:underline">
            open-source repository
          </a>
          .
        </p>
        <p data-testid="privacy-status" className="mt-6 max-w-[56ch] font-mono text-xs text-muted">
          npx getdna and ssh dna.vicent.io are not live yet. This is how they are built: the linked code already enforces it, except publishing and the private-item review, which are designed (docs/SECURITY.md) and arrive with the command.
        </p>

        <ul className="mt-12 grid gap-x-16 border-t border-border sm:grid-cols-2">
          {GUARANTEES.map((guarantee) => (
            <li key={guarantee.title} data-testid="guarantee" className="border-b border-border py-6">
              <p className="font-medium">{guarantee.title}</p>
              <p className="mt-1 text-[15px] text-muted">{guarantee.body}</p>
              <a
                data-testid="guarantee-source"
                href={sourceFile(guarantee.source)}
                className="mt-3 inline-block font-mono text-xs text-muted underline-offset-4 hover:text-text hover:underline"
              >
                {guarantee.source}
              </a>
            </li>
          ))}
        </ul>

        <section className="mt-16 max-w-[56ch]">
          <h2 className="font-mono text-xs text-muted">ssh dna.vicent.io</h2>
          <p className="mt-3 text-[15px] text-muted">
            The SSH door runs on our server, so it only reads public GitHub data, uses our AI key and keeps no tokens. To include private
            repositories or your local agent files, use npx getdna: it never leaves your machine.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
