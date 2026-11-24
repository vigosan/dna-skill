import { ExampleCards } from "@/components/landing/example-cards";
import { ExampleProfile } from "@/components/landing/example-profile";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { SkillsShowcase } from "@/components/landing/skills-showcase";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <ExampleProfile />
        <SkillsShowcase />
        <ExampleCards />
      </main>
      <SiteFooter />
    </>
  );
}
