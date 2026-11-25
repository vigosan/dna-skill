import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Logo } from "@/components/ui/logo";

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-10">
      <div className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <ThemeToggle />
      </div>
    </header>
  );
}
