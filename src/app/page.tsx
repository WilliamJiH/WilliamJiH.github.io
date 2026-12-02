import { HeroSection } from '@/components/sections/HeroSection';
import { TechStackSection } from '@/components/sections/TechStackSection';
import { WorldMapSection } from '@/components/sections/WorldMapSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { SectionParticleTransition } from '@/components/sections/SectionParticleTransition';
import { Footer } from '@/components/layout/Footer';
import { MyFloatingDock } from '@/components/floating-dock';
import { ElegantIntroTransition } from '@/components/ElegantIntroTransition';

export default function Home() {
  const year = new Date().getFullYear();
  return (
    <>
      <ElegantIntroTransition />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:bg-black focus:p-3 focus:text-accent">
        Skip to content
      </a>
      <MyFloatingDock />
      <SectionParticleTransition />
      <main id="main-content" tabIndex={-1}>
        <HeroSection year={year} />
        <TechStackSection />
        <WorldMapSection />
        <ProjectsSection />
      </main>
      <Footer year={year} />
    </>
  );
}
