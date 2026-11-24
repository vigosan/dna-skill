import { ThemeToggle } from "@/components/theme/theme-toggle";
import { GithubMark } from "@/components/ui/github-mark";
import { Logo } from "@/components/ui/logo";

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#skills", label: "Skills" },
  { href: "#example", label: "Example" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10">
      <div className="flex h-20 items-center justify-between gap-4 border-b border-border">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-[15px] text-muted sm:gap-6">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className="hidden transition-colors hover:text-text md:inline">
              {item.label}
            </a>
          ))}
          <button
            type="button"
            disabled
            title="GitHub sign-in arrives with profile claiming"
            data-testid="sign-in"
            className="hidden items-center gap-2 text-muted disabled:cursor-not-allowed sm:inline-flex"
          >
            <GithubMark className="size-4" />
            Sign in with GitHub
            <span className="rounded-full border border-border px-1.5 font-mono text-[10px] uppercase tracking-wider">
              Soon
            </span>
          </button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
