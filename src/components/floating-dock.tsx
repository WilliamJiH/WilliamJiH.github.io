'use client';

import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { label: 'Core', sectionId: 'core' },
  { label: 'Experience', sectionId: 'world-map' },
  { label: 'Projects', sectionId: 'projects-section' },
] as const;

export function MyFloatingDock() {
  const [activeSection, setActiveSection] = useState<string>('core');

  useEffect(() => {
    const sections = [...NAV_ITEMS.map(({ sectionId }) => sectionId), 'initialize-contact'];
    const targets = sections.map(id => document.getElementById(id));

    const updateActiveSection = () => {
      const activationLine = window.innerHeight / 3;
      let current = 'core';
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= activationLine) current = target.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        current = 'initialize-contact';
      }
      setActiveSection(current);
    };

    const frame = requestAnimationFrame(updateActiveSection);
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  return (
    <nav className="portfolio-nav" aria-label="Main navigation">
      <ul>
        {NAV_ITEMS.map(({ label, sectionId }) => (
          <li key={sectionId}>
            <a href={'#' + sectionId} aria-current={activeSection === sectionId ? 'location' : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
