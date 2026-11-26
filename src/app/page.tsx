import { FeaturedProfile } from "@/components/landing/featured-profile";
import { Hero } from "@/components/landing/hero";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { Steps } from "@/components/landing/steps";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col overflow-x-clip">
        <Hero />
        <Steps />
        <FeaturedProfile />
      </main>
      <SiteFooter />
    </>
  );
}
