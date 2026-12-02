'use client';

import { useEffect, useRef } from 'react';
import { bindSectionWheelSnap } from '@/lib/section-wheel-snap';
import { sampleSection } from './section-particle-mask';

const SECTION_IDS = ['core', 'tech-stack', 'world-map', 'projects-section'];
const PURPLES = ['#8a4ce1', '#b579ff', '#d5a6ff', '#f3d9ff'];

function ease(start: number, end: number, value: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function SectionParticleTransition() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sections = SECTION_IDS.flatMap(id => {
      const section = document.getElementById(id);
      const content = section?.querySelector<HTMLElement>(':scope > :is(.portfolio-container, .portfolio-hero-content)');
      return section && content ? [{ section, content }] : [];
    });
    const listeners = new AbortController();
    bindSectionWheelSnap(sections.map(({ section }) => section), listeners.signal);
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return () => listeners.abort();

    type Section = typeof sections[number];
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canAnimate = () => !preference.matches && !document.hidden && !document.querySelector('dialog[open]');
    const currentSection = () => sections.find(({ section }) => {
      const rect = section.getBoundingClientRect();
      const line = window.innerHeight * 0.58;
      return rect.top <= line && rect.bottom > line;
    });

    let current = sections.find(({ section }) => '#' + section.id === window.location.hash) ?? currentSection();
    let pending: { target: Section; until: number } | undefined;
    let scrollFrame = 0;
    let paintFrame = 0;
    let fades: Animation[] = [];

    const stop = () => {
      cancelAnimationFrame(paintFrame);
      paintFrame = 0;
      for (const animation of fades) animation.cancel();
      fades = [];
      canvas.hidden = true;
    };

    const play = (from: Section, to: Section) => {
      stop();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const count = width < 768 ? 720 : 1500;
      const duration = width < 768 ? 710 : 900;
      let source;
      let destination;
      try {
        source = sampleSection(from.section, from.content, width, height, count);
        destination = sampleSection(to.section, to.content, width, height, count);
      } catch {
        return; // The page remains navigable if the browser blocks canvas readback.
      }
      if (!source.length || !destination.length) return;

      const sourceRect = from.section.getBoundingClientRect();
      const sourceMiddle = source.reduce((sum, point) => sum + point.y, 0) / source.length;
      const origin =
        sourceRect.bottom < 0 ? height * 0.27 - sourceMiddle
          : sourceRect.top > height ? height * 0.73 - sourceMiddle
            : sourceRect.top;
      const particleCount = Math.max(source.length, destination.length);
      const particles = Array.from({ length: particleCount }, (_, index) => {
        const start = source[Math.floor(index * source.length / particleCount)];
        const end = destination[Math.floor(index * destination.length / particleCount)];
        const angle = Math.random() * Math.PI * 2;
        const gap = (0.15 + Math.random() * 0.85) * Math.min(width, height) * 0.19;
        return {
          start, end,
          driftX: Math.cos(angle) * gap,
          driftY: Math.sin(angle) * gap * 0.72,
          delay: Math.random() * 0.12,
          size: 0.8 + Math.random() * 1.65,
        };
      });

      const density = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(2_700_000 / (width * height)));
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      canvas.hidden = false;
      fades = [
        from.content.animate([
          { opacity: 1 }, { opacity: 0, offset: 0.21 }, { opacity: 0, offset: 0.75 }, { opacity: 1 },
        ], duration),
        to.content.animate([
          { opacity: 1 }, { opacity: 0.05, offset: 0.12 }, { opacity: 0.05, offset: 0.7 }, { opacity: 1 },
        ], duration),
      ];

      const begin = performance.now();
      const draw = (now: number) => {
        const time = (now - begin) / duration;
        if (time >= 1 || !canAnimate()) return stop();
        const targetTop = to.section.getBoundingClientRect().top;
        context.clearRect(0, 0, width, height);
        const opacity = ease(0, 0.14, time) * (1 - ease(0.84, 1, time));
        particles.forEach(({ start, end, driftX, driftY, delay, size }, index) => {
          const travel = ease(0.17 + delay, 0.76 + delay * 0.42, time);
          const scatter = Math.sin(Math.PI * ease(0.02 + delay, 0.77 + delay * 0.43, time));
          const x = start.x + (end.x - start.x) * travel + driftX * scatter;
          const y = start.y + origin + (end.y + targetTop - start.y - origin) * travel
            + driftY * scatter - Math.sin(Math.PI * travel) * height * 0.07;
          if (x < -12 || x > width + 12 || y < -12 || y > height + 12) return;

          context.fillStyle = PURPLES[index % PURPLES.length];
          context.globalAlpha = opacity * 0.13;
          if (index % 4 === 3) context.fillRect(x - size, y - size, size * 3, size * 3);
          context.globalAlpha = opacity * (0.68 + 0.32 * (index % 3) / 2);
          context.fillRect(x, y, size, size);
        });
        paintFrame = requestAnimationFrame(draw);
      };
      paintFrame = requestAnimationFrame(draw);
    };

    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const next = currentSection();
        if (pending && performance.now() < pending.until && next !== pending.target) return;
        pending = undefined;
        if (next === current) return;
        const previous = current;
        current = next;
        if (previous && next && next.section.id !== 'core' && canAnimate()) play(previous, next);
        else stop();
      });
    };

    const onLink = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.defaultPrevented || event.metaKey
        || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = event.target.closest('a')?.getAttribute('href');
      const target = sections.find(({ section }) => href === '#' + section.id);
      pending = target && target !== current ? { target, until: performance.now() + 1400 } : undefined;
    };
    const clearPending = () => { pending = undefined; };
    const onResize = () => {
      current = currentSection();
      clearPending();
      stop();
    };

    const passive = { passive: true, signal: listeners.signal };
    window.addEventListener('scroll', onScroll, passive);
    window.addEventListener('resize', onResize, passive);
    window.addEventListener('wheel', clearPending, passive);
    window.addEventListener('touchstart', clearPending, passive);
    document.addEventListener('click', onLink, passive);
    document.addEventListener('focusin', stop, passive);
    document.addEventListener('visibilitychange', stop, passive);
    preference.addEventListener('change', stop, passive);
    return () => {
      listeners.abort();
      cancelAnimationFrame(scrollFrame);
      stop();
    };
  }, []);

  return <canvas ref={canvasRef} className="section-particles" aria-hidden="true" hidden />;
}
