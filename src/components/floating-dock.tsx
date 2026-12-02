'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Core', sectionId: 'core' },
  { label: 'Work Experience', sectionId: 'world-map' },
  { label: 'Projects', sectionId: 'projects-section' },
  { label: 'Contacts', sectionId: 'initialize-contact' },
] as const;
const AVATAR_SCROLL_THRESHOLD = 48;

export function MyFloatingDock() {
  const [activeSection, setActiveSection] = useState<string>('core');
  const [showAvatar, setShowAvatar] = useState(false);
  const [open, setOpen] = useState(false);
  const desktopNav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    const targets = NAV_ITEMS.map(({ sectionId }) => document.getElementById(sectionId));
    const wide = window.matchMedia('(width >= 48rem)');

    const updateNavigation = () => {
      const pastTop = wide.matches && window.scrollY >= AVATAR_SCROLL_THRESHOLD;
      setShowAvatar(pastTop);
      if (!pastTop) setOpen(false);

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

    const frame = requestAnimationFrame(updateNavigation);
    window.addEventListener('scroll', updateNavigation, { passive: true });
    window.addEventListener('resize', updateNavigation);
    wide.addEventListener('change', updateNavigation);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateNavigation);
      window.removeEventListener('resize', updateNavigation);
      wide.removeEventListener('change', updateNavigation);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };

    document.addEventListener('pointerdown', event => {
      const nav = desktopNav.current;
      if (!(event.target instanceof Node) || !nav || nav.contains(event.target)) return;
      if (nav.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
      setOpen(false);
    }, options);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      toggle.current?.focus({ preventScroll: true });
      setOpen(false);
    }, options);
    return () => controller.abort();
  }, [open]);

  return (
    <>
      <nav className="portfolio-nav" aria-label="Main navigation" data-hidden={showAvatar} inert={showAvatar}>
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

      <nav
        ref={desktopNav}
        className="avatar-navigation"
        aria-label="Main navigation"
        data-visible={showAvatar}
        data-open={open}
        inert={!showAvatar}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={toggle}
          type="button"
          className="avatar-navigation-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(value => !value)}
        >
          <span aria-hidden="true" />
        </button>
        <ul id={menuId} className="avatar-navigation-links" inert={!open}>
          {NAV_ITEMS.map(({ label, sectionId }) => (
            <li key={sectionId}>
              <a
                href={'#' + sectionId}
                aria-current={activeSection === sectionId ? 'location' : undefined}
                onClick={() => {
                  toggle.current?.focus({ preventScroll: true });
                  setOpen(false);
                }}
              >
                <span>{label}</span>
                <ArrowUpRight size={20} strokeWidth={1.4} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
