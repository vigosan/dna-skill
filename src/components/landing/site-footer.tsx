import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-6 border-t border-border py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Logo />
          <p>Every developer is a skill.</p>
        </div>
        <div className="flex flex-col gap-1 sm:items-end">
          <p>
            An indie project by{" "}
            <a href="https://vicent.io" className="text-text underline-offset-4 hover:underline">
              vicent.io
            </a>
          </p>
          <p className="font-mono text-xs">Prototype · all profile data on this page is fictional</p>
        </div>
      </div>
    </footer>
  );
}
