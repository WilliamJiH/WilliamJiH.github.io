'use client';

import React, { useEffect, useRef, useState } from 'react';
import { SectionHeading } from '@/components/sections/SectionHeading';
import { Github, Instagram, Mail, MapPin } from 'lucide-react';

const PING_PATH = '/ping.txt';
const EMAIL_PARTS = ['williamji12345', 'gmail.com'];
const CONTACT_TEXT = {
  email: EMAIL_PARTS.join(' at ').replace('.', ' · '),
  location: 'Toronto, ON',
};
type Contact = keyof typeof CONTACT_TEXT;

export const Footer: React.FC<{ year: number }> = ({ year }) => {
  const [latency, setLatency] = useState<number | 'unavailable' | null>(null);
  const [contact, setContact] = useState<Contact | null>(null);
  const [typedLength, setTypedLength] = useState(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const terminalText = contact ? CONTACT_TEXT[contact] : '';
  const isTyping = typedLength < terminalText.length;
  const latencyText = typeof latency === 'number'
    ? `${latency} ms`
    : latency === null ? 'Measuring…' : 'Unavailable';

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    const timeout = setTimeout(() => controller.abort(), 5000);
    const startedAt = performance.now();

    fetch(PING_PATH, { method: 'HEAD', cache: 'no-store', signal: controller.signal })
      .then((response) => {
        if (disposed) return;
        setLatency(response.ok ? Math.round(performance.now() - startedAt) : 'unavailable');
      })
      .catch(() => {
        if (!disposed) setLatency('unavailable');
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      disposed = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  function showContact(next: Contact) {
    clearTimeout(typingTimer.current);
    setContact(next);

    const { length: textLength } = CONTACT_TEXT[next];
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let length = 0;

    function typeNextCharacter() {
      length = motionPreference.matches ? textLength : length + 1;
      setTypedLength(length);
      if (length < textLength) {
        typingTimer.current = setTimeout(typeNextCharacter, 48);
      }
    }

    typeNextCharacter();
  }

  return (
    <footer id="initialize-contact" aria-labelledby="contact-heading">
      <div className="portfolio-section">
        <div className="portfolio-container">
          <SectionHeading id="contact-heading" title="INITIALIZE_CONTACT" detail="Communication channel" />
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-10">
          
          {/* Left: Contact Info */}
          <div className="space-y-6">
            <p className="text-portfolio-muted text-sm md:text-base font-sans leading-relaxed">
              Available for high-bandwidth collaborative architectural development. 
              Current response latency: <span className="whitespace-nowrap text-accent">{latencyText}</span>.
            </p>

            <div className="flex gap-4">
              {[
                { label: "GitHub", icon: Github, href: "https://github.com/williamjiH", type: 'link' },
                { label: "Instagram", icon: Instagram, href: "https://www.instagram.com/itswilliam.j/", type: 'link' },
                { label: 'Show email address', icon: Mail, type: 'email' },
                { label: 'Show location', icon: MapPin, type: 'location' }
              ].map((item) => (
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    target={item.type === "link" ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="focus-visible:outline-2 focus-visible:outline-accent w-12 h-12 flex items-center justify-center bg-portfolio-panel/70 border border-accent/20 hover:border-accent hover:shadow-[inset_0_0_15px_rgba(177,124,255,0.2)] transition-all duration-300"
                  >
                    <item.icon className="w-5 h-5 text-accent" />
                  </a>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    aria-label={item.label}
                    aria-controls="contact-output"
                    onClick={() => showContact(item.type === 'email' ? 'email' : 'location')}
                    className="focus-visible:outline-2 focus-visible:outline-accent w-12 h-12 flex items-center justify-center bg-portfolio-panel/70 border border-accent/20 hover:border-accent hover:shadow-[inset_0_0_15px_rgba(177,124,255,0.2)] transition-all duration-300 cursor-pointer"
                  >
                    <item.icon className="w-5 h-5 text-accent" />
                  </button>
                )
              ))}
            </div>
          </div>

          {/* Right: Terminal UI */}
          <div className="relative group block">
            <div className="absolute -inset-1 bg-accent/10 blur opacity-0 group-hover:opacity-100 transition duration-1000"></div>
            <div className="relative bg-portfolio-panel border border-accent/25 font-terminal text-[12px] md:text-sm min-h-[150px]">
              <div className="flex items-center gap-1.5 border-b border-portfolio-line px-4 py-3 md:px-5">
                <div className="size-1.5 rounded-full bg-accent" />
                <div className="size-1.5 rounded-full bg-accent/40" />
                <div className="size-1.5 rounded-full bg-accent/30" />
                <span className="ml-2 text-neutral-400 uppercase tracking-widest text-[12px]">TERMINAL - bash</span>
              </div>
              <div className="space-y-2 p-4 md:p-5">
                <p className="text-accent-soft">guest@portfolio:~$ <span className="text-white">HEAD {PING_PATH}</span></p>
                <p className={typeof latency === 'number' ? 'text-green-500/80' : 'text-neutral-400'}>HTTP round trip: {latencyText}</p>
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
                  <p className="text-accent-soft whitespace-nowrap">guest@portfolio:~$</p>
                  <div className="flex flex-wrap items-center">
                    <div id="contact-output" className="text-white break-all" role="status">
                      {isTyping && (
                        <span aria-hidden="true">
                          {terminalText.slice(0, typedLength)}
                        </span>
                      )}
                      {!isTyping && contact === 'email' && (
                        <a className="no-underline focus-visible:outline-2 focus-visible:outline-accent" href={EMAIL_PARTS.join('@')}>
                          {terminalText}
                        </a>
                      )}
                      {!isTyping && contact === 'location' && terminalText}
                    </div>
                    <span aria-hidden="true" className="ml-1 inline-block h-4 w-2 shrink-0 bg-accent motion-safe:animate-[terminal-caret_1.5s_linear_infinite]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        </div>
      </div>
      <div className="portfolio-legal">
        <div className="portfolio-container flex flex-wrap items-center justify-between gap-3 text-[10px] tracking-wider text-portfolio-muted">
          <p>© {year} WJ // Designed &amp; Developed with Love</p>
          <a href="#core" className="uppercase text-accent-soft hover:text-white">↑ Back to core</a>
          <p>V3.0.0-STABLE</p>
        </div>
      </div>
    </footer>
  );
};
