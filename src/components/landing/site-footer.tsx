import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
      <div className="flex items-center justify-between gap-6 border-t border-border py-6 text-[13px] text-muted">
        <p>
          An indie project by{" "}
          <a href="https://vicent.io" className="text-text underline-offset-4 hover:underline">
            vicent.io
          </a>
        </p>
        <Link href="/privacy" data-testid="footer-privacy" className="text-text underline-offset-4 hover:underline">
          Privacy
        </Link>
      </div>
    </footer>
  );
}
