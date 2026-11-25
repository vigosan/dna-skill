import { ThemeToggle } from "@/components/theme/theme-toggle";
import { GithubMark } from "@/components/ui/github-mark";
import { Logo } from "@/components/ui/logo";

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
      <div className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-4 text-sm text-muted">
          <button
            type="button"
            disabled
            title="GitHub sign-in arrives with profile claiming"
            data-testid="sign-in"
            className="hidden items-center gap-2 disabled:cursor-not-allowed sm:inline-flex"
          >
            <GithubMark className="size-4" />
            Sign in
            <span className="font-mono text-[10px] uppercase tracking-wider">soon</span>
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
