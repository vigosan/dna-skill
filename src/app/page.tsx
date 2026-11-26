import { DnaRain } from "@/components/dna/dna-rain";
import { Hero } from "@/components/landing/hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export default function Home() {
  return (
    <>
      <DnaRain />
      <SiteHeader />
      <main className="flex flex-1 flex-col overflow-x-clip">
        <Hero />
      </main>
      <SiteFooter />
    </>
  );
}
