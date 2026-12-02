'use client';

import React, { useRef, useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { motion } from 'motion/react';
import dynamic from 'next/dynamic';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CornerBracketButton } from '@/components/ui/CornerBracketButton';


const SciFiGlobe = dynamic(() => import('@/components/SciFiGlobe'), { ssr: false });

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onChange: () => void) {
  const preference = window.matchMedia(REDUCED_MOTION);
  preference.addEventListener('change', onChange);
  return () => preference.removeEventListener('change', onChange);
}

// ── Animated counter hook ──
function useCountUp(target: number, duration: number, started: boolean): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!started) return;
    let startTime: number | null = null;
    let raf: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, started]);

  return count;
}

const heroStats = (year: number) => [
  { value: year - 2022, suffix: '', label: 'Experience' },
  { value: 12, suffix: '', label: 'Projects' },
  { value: 40, suffix: '+', label: 'AI Tutorials' },
  { value: 21, suffix: '', label: 'Countries' },
];

const StatItem: React.FC<{
  value: number; suffix: string; label: string; delay: number; reduceMotion: boolean;
}> = ({ value, suffix, label, delay, reduceMotion }) => {
  const [visible, setVisible] = useState(false);
  const count = useCountUp(value, 1800, visible && !reduceMotion);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [reduceMotion, delay]);

  return (
    <motion.div data-hero-reveal
      className='flex flex-col items-center gap-1'
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={visible || reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: 'easeOut' }}
    >
      <span
        className='text-2xl sm:text-[28px] text-white'
        style={{
          fontFamily: 'var(--font-urbanist), system-ui, sans-serif',
          fontWeight: 700,
          letterSpacing: '-0.02em',
        }}
      >
        {reduceMotion ? value : count}{suffix}
      </span>
      <span
        className='text-[9px] tracking-[0.12em] max-[360px]:tracking-[0.04em] uppercase text-portfolio-muted'
        style={{ fontFamily: 'var(--font-brandon), system-ui, sans-serif' }}
      >
        <span className="hidden sm:inline">{label}</span>
        <span className="sm:hidden">{label === 'AI Tutorials' ? 'Tutorials' : label}</span>
      </span>
    </motion.div>
  );
};

// ── Year to Roman numeral ──
function toRoman(num: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let result = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) { result += syms[i]; num -= vals[i]; }
  }
  return result;
}

// ── System ID → Role tag with scramble transition ──────────
const ROLES = ['Full-stack Developer', 'Data Analyst', 'Vibe Coder'];
const SYSTEM_ID_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const START_DELAY = 4000;
const SCRAMBLE_DURATION = 2000;
const ROLE_DURATION = 5000;

function HeroRoleBadge() {
  const [badge, setBadge] = useState<{ text: string; phase: 'role' | 'system' } | null>(null);

  useEffect(() => {
    const motionPreference = window.matchMedia(REDUCED_MOTION);
    let timer: ReturnType<typeof setTimeout>;
    let scramble: ReturnType<typeof setInterval>;
    let roleIndex = 0;

    function showSystemId() {
      setBadge({ text: '_________', phase: 'system' });
      scramble = setInterval(() => {
        const text = Array.from({ length: 9 }, () => (
          SYSTEM_ID_CHARACTERS[Math.floor(Math.random() * SYSTEM_ID_CHARACTERS.length)]
        )).join('');
        setBadge({ text, phase: 'system' });
      }, 60);

      timer = setTimeout(() => {
        clearInterval(scramble);
        setBadge({ text: ROLES[roleIndex], phase: 'role' });
        roleIndex = (roleIndex + 1) % ROLES.length;
        timer = setTimeout(showSystemId, ROLE_DURATION);
      }, SCRAMBLE_DURATION);
    }

    function syncMotionPreference() {
      clearTimeout(timer);
      clearInterval(scramble);
      setBadge(null);
      roleIndex = 0;
      if (!motionPreference.matches) timer = setTimeout(showSystemId, START_DELAY);
    }

    if (!motionPreference.matches) timer = setTimeout(showSystemId, START_DELAY);
    motionPreference.addEventListener('change', syncMotionPreference);
    return () => {
      clearTimeout(timer);
      clearInterval(scramble);
      motionPreference.removeEventListener('change', syncMotionPreference);
    };
  }, []);

  const isRole = badge?.phase !== 'system';
  const borderColor = isRole ? 'rgba(186,164,222,0.27)' : 'rgba(255,255,255,0.15)';
  const edgeColor = isRole ? '#b17cff' : 'rgba(255,255,255,0.5)';
  const edgeSize = isRole ? 0 : 8;
  const edgeStyle: CSSProperties = { backgroundColor: edgeColor };
  const edgeClass = 'pointer-events-none absolute z-10 motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-in-out';

  return (
    <>
      <span className="sr-only">Full-stack Developer and Data Analyst</span>
      <p
        aria-hidden="true"
        className={'hero-role relative mb-6 inline-flex max-w-full items-center motion-safe:[transition:opacity_0.6s_ease-out,translate_0.6s_ease-out,border-color_0.5s,background-color_0.5s]'
         }
        style={{
          fontFamily: 'var(--font-brandon), system-ui, sans-serif',
          border: '1px solid ' + borderColor,
          backgroundColor: isRole ? 'rgba(16,12,22,0.92)' : 'transparent',
        }}
      >
        {(['top', 'bottom'] as const).map((vertical) => (
          (['left', 'right'] as const).map((horizontal) => (
            <span key={vertical + horizontal}>
              <span className={edgeClass} style={{ ...edgeStyle, [vertical]: 0, [horizontal]: 0, width: edgeSize, height: 1.5 }} />
              <span className={edgeClass} style={{ ...edgeStyle, [vertical]: 0, [horizontal]: 0, width: 1.5, height: edgeSize }} />
            </span>
          ))
        ))}
        <span
          className="shrink-0 px-4 py-2.5 text-[10px] font-bold tracking-[0.15em] uppercase motion-safe:transition-colors motion-safe:duration-500"
          style={{ color: isRole ? '#fff' : 'rgba(255,255,255,0.7)' }}
        >
          {isRole ? "Hi, I'm" : 'SYSTEM_ID'}
        </span>
        <span
          className="-mr-px inline-block min-w-0 border py-2.5 text-center text-[10px] font-bold tracking-[0.1em] uppercase motion-safe:transition-colors motion-safe:duration-500"
          style={{
            width: isRole ? 'auto' : 110,
            paddingInline: isRole ? 16 : 0,
            borderColor,
            color: isRole ? '#b17cff' : 'rgba(255,255,255,0.7)',
            backgroundColor: isRole ? 'rgba(27,18,41,0.9)' : 'rgba(255,255,255,0.08)',
          }}
        >
          {badge?.text ?? ROLES[1]}
        </span>
      </p>
    </>
  );
}

function HardwareDiagnostic({ reduceMotion }: { reduceMotion: boolean }) {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (window.matchMedia('(max-width: 390px)').matches) return;
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) {
        setEnabled(false);
        return;
      }

      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : '';
      setEnabled(!/swiftshader|llvmpipe|software/i.test(renderer));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (enabled === null) return null;

  return (
    <motion.div data-hero-reveal
      className="absolute bottom-7 left-[6%] z-10 select-none max-[390px]:hidden"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduceMotion ? { duration: 0 } : { delay: 3.5, duration: 0.8 }}
    >
      <p className="text-[9px] font-bold leading-none tracking-[0.2em] uppercase">
        <span className="text-neutral-500">HARDWARE ACCELERATION:&nbsp;&nbsp;</span>
        <span className={enabled ? 'text-neutral-500' : 'text-red-800'}>
          {enabled ? 'ENABLED' : 'DISABLED'}
        </span>
      </p>
    </motion.div>
  );
}

export function HeroSection({ year }: { year: number }) {
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const gridRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const [showGlobe, setShowGlobe] = useState(false);

  useEffect(() => {
    const container = globeRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(([entry]) => setShowGlobe(entry.isIntersecting));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduceMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const x = ((event.clientX / window.innerWidth) - 0.5) * 20;
      const y = ((event.clientY / window.innerHeight) - 0.5) * 15;
      if (gridRef.current) gridRef.current.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [reduceMotion]);

  const wordVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.2 },
    },
  };

  const firstName = 'William';
  const lastName = 'Ji';
  const subtitle = 'Building domain-focused intelligent agents that transform complex workflows into practical, scalable products.';

  return (
    <section
      id="core"
      className="portfolio-hero relative w-full overflow-hidden"
      aria-labelledby='hero-heading'
    >
      {/* Background grid */}
      <div className='grid-perspective' aria-hidden='true'>
        <div
          ref={gridRef}
          className='grid-plane'
          style={{
            backgroundImage: [
              'linear-gradient(rgba(174,151,222,0.045) 1px, transparent 1px)',
              'linear-gradient(90deg, rgba(174,151,222,0.045) 1px, transparent 1px)',
            ].join(','),
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className='hero-floor' aria-hidden='true'><i /><i /></div>

      {/* Content — two-column on desktop */}
      <div className='portfolio-screen portfolio-hero-content relative z-10 mx-auto flex w-full flex-col'>
        <div className='flex-1 flex flex-col items-center justify-center lg:flex-row lg:items-stretch'>
          {/* ── Left: text & buttons ── */}
          <div className='hero-copy flex w-full flex-col items-start justify-center pt-9 text-left lg:w-[51%] lg:py-10'>
            <HeroRoleBadge />
            <header className='mb-8'>
              <motion.h1 data-hero-reveal id="hero-heading"
                className='hero-name relative mb-5 font-bold'
                variants={wordVariants}
                initial={reduceMotion ? false : 'hidden'}
                animate='visible'
              >
                <motion.span data-hero-reveal
                  className='text-white inline-block mr-3 sm:mr-4'
                  initial={reduceMotion ? false : { opacity: 0, x: -60 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.7, ease: 'easeOut', delay: 0.2 }}
                >
                  {firstName}
                </motion.span>
                <motion.span data-hero-reveal
                  className='inline-block'
                  style={{ color: '#b17cff' }}
                  initial={reduceMotion ? false : { opacity: 0, x: 60 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.7, ease: 'easeOut', delay: 0.5 }}
                >
                  {lastName}
                </motion.span>
              </motion.h1>

              <motion.p data-hero-reveal
                className='text-base sm:text-lg text-portfolio-muted leading-relaxed max-w-[31rem]'
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={reduceMotion ? { duration: 0 } : { delay: 2, duration: 0.8, ease: 'easeOut' }}
              >
                {subtitle}
              </motion.p>
            </header>

            {/* CTA buttons */}
            <motion.div data-hero-reveal
              className='hero-actions flex flex-wrap items-center gap-3'
              initial={reduceMotion ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut', delay: 4 }}
            >
              <CornerBracketButton
                variant='filled'
                href="#projects-section"
              >
                View Projects <ArrowRight size={15} aria-hidden='true' />
              </CornerBracketButton>
              <CornerBracketButton
                variant='outline'
                href="#initialize-contact"
              >
                Contact Me <ArrowUpRight size={15} aria-hidden='true' />
              </CornerBracketButton>
            </motion.div>

            {/* Stats row */}
            <motion.div data-hero-reveal
              className='hero-stats grid grid-cols-4 mt-10 w-full max-w-[32rem]'
              initial={reduceMotion ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut', delay: 4.5 }}
            >
              {heroStats(year).map((stat, i) => (
                <div
                  key={stat.label}
                >
                  <StatItem
                    value={stat.value}
                    suffix={stat.suffix}
                    label={stat.label}
                    delay={4500 + i * 150}
                    reduceMotion={reduceMotion}
                  />
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: 3D globe ── */}
          <motion.div data-hero-reveal
            ref={globeRef}
            aria-hidden='true'
            className='flex w-full lg:w-[49%] items-center justify-center pt-4 lg:pt-8'
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={reduceMotion ? { duration: 0 } : { delay: 2.5, duration: 1.2 }}
          >
            <div className='hero-globe w-full aspect-square max-w-[460px]'>
              <div className='hero-orbits' />
              {showGlobe && <SciFiGlobe reducedMotion={reduceMotion} />}
              <span className='hero-network'>Travel Map</span>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div data-hero-reveal
          className='hero-scroll-indicator flex justify-center pb-4'
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut', delay: 4 }}
        >
          <a href='#tech-stack'
            className='relative grid min-h-11 min-w-11 place-items-center focus-visible:outline-2 focus-visible:outline-accent'
            aria-label='Go to tech stack'
          >
            <svg
              width='40'
              height='32'
              viewBox='0 0 40 32'
              fill='none'
              aria-hidden='true'
              className='block'
              style={{ filter: 'drop-shadow(0 0 8px rgba(177,124,255,0.2))' }}
            >
              {/* top */}
              <motion.path
                d='M10 8 L20 16 L30 8'
                stroke='#b17cff'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeLinejoin='round'
                animate={reduceMotion ? { opacity: 1 } : { opacity: [0.2, 1, 0.2] }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.8, ease: 'easeInOut', repeat: Infinity, delay: 0 }}
              />
              {/* middle */}
              <motion.path
                d='M10 14 L20 22 L30 14'
                stroke='#b17cff'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeLinejoin='round'
                animate={reduceMotion ? { opacity: 1 } : { opacity: [0.2, 1, 0.2] }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.8, ease: 'easeInOut', repeat: Infinity, delay: 0.2 }}
              />
              {/* bottom */}
              <motion.path
                d='M10 20 L20 28 L30 20'
                stroke='#b17cff'
                strokeWidth='2.5'
                strokeLinecap='round'
                strokeLinejoin='round'
                animate={reduceMotion ? { opacity: 1 } : { opacity: [0.2, 1, 0.2] }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.8, ease: 'easeInOut', repeat: Infinity, delay: 0.4 }}
              />
            </svg>
          </a>
        </motion.div>
      </div>

      {/* Bottom-left diagnostic */}
      <HardwareDiagnostic reduceMotion={reduceMotion} />

      {/* Bottom-right stamp */}
      <motion.div data-hero-reveal
        className='absolute bottom-7 right-[6%] z-10 text-right select-none hidden sm:block'
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reduceMotion ? { duration: 0 } : { delay: 3.5, duration: 0.8 }}
      >
        <p className='text-[9px] tracking-[0.25em] text-neutral-500'>
          EST.&nbsp;&nbsp;{toRoman(year)}
        </p>
        <p className='text-[9px] tracking-[0.2em] text-accent font-bold mt-0.5'>
          BUILD 2.0.0-STABLE
        </p>
      </motion.div>

    </section>
  );
}
