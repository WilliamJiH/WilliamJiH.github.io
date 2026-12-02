'use client';

import { useEffect, useRef } from 'react';

const WAVE_COLORS = Array.from({ length: 32 }, (_, index) => {
  const light = index / 31;
  return `rgb(${Math.round(143 + 64 * light)}, ${Math.round(87 + 52 * light)}, 255)`;
});

function waveHeight(u: number, depth: number, time: number) {
  return Math.sin(u * 4.7 + depth * 3.5 + time * 0.63)
    + 0.42 * Math.cos(u * 8 - depth * 4.4 - time * 0.39);
}

function makeGlow() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const context = sprite.getContext('2d');
  if (!context) return sprite;
  const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  glow.addColorStop(0, '#dfbdff');
  glow.addColorStop(0.24, '#af70fa91');
  glow.addColorStop(1, '#9042e600');
  context.fillStyle = glow;
  context.fillRect(0, 0, 32, 32);
  return sprite;
}

export function HeroBackground() {
  const backgroundRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const background = backgroundRef.current;
    const canvas = canvasRef.current;
    const hero = background?.parentElement;
    const context = canvas?.getContext('2d');
    if (!background || !hero || !canvas || !context) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stars = Array.from({ length: 100 }, () => ({
      x: Math.random(), y: Math.random(),
      size: 0.3 + Math.random() * 1.3,
      alpha: 0.12 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.05 + Math.random() * 0.14,
    }));
    const glow = makeGlow();
    const target = { x: 0, y: 0 };
    const parallax = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let waveViewport = 0;
    let ribbonInk: CanvasGradient;
    let elapsed = 0;
    let previousTime = 0;
    let frame = 0;
    let inView = false;

    const paint = () => {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      const compact = width < 768;
      context.fillStyle = '#9f68f6';
      const starCount = compact ? 45 : stars.length;
      for (let index = 0; index < starCount; index++) {
        const { x, y, size, alpha, phase, speed } = stars[index];
        const starX = x * width + parallax.x * size * 11;
        const starY = ((y + elapsed * speed * 0.001) % 1) * height + parallax.y * size * 5;
        const shimmer = alpha * (0.65 + 0.35 * Math.sin(elapsed * 0.75 + phase));
        context.globalAlpha = shimmer;
        context.beginPath();
        context.arc(starX, starY, size, 0, Math.PI * 2);
        context.fill();
        if (size > 1.4) {
          context.globalAlpha = shimmer * 0.17;
          context.drawImage(glow, starX - size * 3.5, starY - size * 3.5, size * 7, size * 7);
        }
      }

      // Rows spread and brighten toward the viewer to form a single perspective surface.
      const columns = compact ? 90 : 155;
      const rows = compact ? 38 : 56;
      const base = waveViewport * (compact ? 0.83 : 0.79);
      const amplitude = waveViewport * (compact ? 0.047 : 0.067);
      for (let row = 0; row < rows; row++) {
        const q = row / (rows - 1);
        const depth = 0.16 + 0.84 * q;
        const spread = width * (0.36 + 1.08 * q);
        const baseline = base + (q * q - 0.25) * waveViewport * 0.27 + parallax.y * 8 * q;
        const offsetX = width * 0.5 + parallax.x * 13 * q;
        const stripe = Math.exp(-(((q - 0.47) / 0.12) ** 2));
        const strength = (0.37 + 0.63 * depth) * (1 - 0.58 * q ** 4);
        for (let column = 0; column < columns; column++) {
          const u = 2 * column / (columns - 1) - 1;
          const x = offsetX + u * spread;
          if (x < -4 || x > width + 4) continue;
          const y = baseline + waveHeight(u, q, elapsed) * amplitude * (0.55 + 0.65 * q);
          const crest = Math.max(0, Math.cos(u * 4.7 + q * 3.5 + elapsed * 0.63 + 0.65));
          const size = (0.36 + depth * 0.68 + crest * 0.24) * 1.5;
          context.globalAlpha = (0.075 + 0.49 * crest ** 2 + 0.42 * stripe * crest) * strength;
          context.fillStyle = WAVE_COLORS[Math.round(crest * (WAVE_COLORS.length - 1))];
          context.fillRect(x, y, size, size);
        }
      }

      context.globalAlpha = 1;
      context.strokeStyle = ribbonInk;
      for (const q of [0.32, 0.53]) {
        const spread = width * (0.36 + 1.08 * q);
        const offsetX = width * 0.5 + parallax.x * 13 * q;
        const baseline = base + (q * q - 0.25) * waveViewport * 0.27 + parallax.y * 8 * q;
        context.beginPath();
        for (let column = 0; column <= 140; column++) {
          const x = column / 140 * width;
          const u = (x - offsetX) / spread;
          const y = baseline + waveHeight(u, q, elapsed) * amplitude * (0.55 + 0.65 * q);
          if (column === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.lineWidth = 9;
        context.globalAlpha = 0.08;
        context.stroke();
        context.lineWidth = 4;
        context.globalAlpha = 0.18;
        context.stroke();
        context.lineWidth = 1.5;
        context.globalAlpha = 1;
        context.stroke();
      }
    };

    const resize = () => {
      const nextWidth = background.clientWidth;
      const nextHeight = background.clientHeight;
      if (!nextWidth || !nextHeight) return;
      const nextWaveViewport = Math.min(nextHeight, window.innerHeight);
      const density = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(3_200_000 / (nextWidth * nextHeight)));
      const pixelWidth = Math.round(nextWidth * density);
      const pixelHeight = Math.round(nextHeight * density);
      if (width === nextWidth && height === nextHeight && waveViewport === nextWaveViewport
        && canvas.width === pixelWidth && canvas.height === pixelHeight) return;
      width = nextWidth;
      height = nextHeight;
      waveViewport = nextWaveViewport;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ribbonInk = context.createLinearGradient(0, 0, width, 0);
      ribbonInk.addColorStop(0, '#9660f000');
      ribbonInk.addColorStop(0.18, '#aa70ff66');
      ribbonInk.addColorStop(0.52, '#b37aff0a');
      ribbonInk.addColorStop(0.86, '#ab6bff77');
      ribbonInk.addColorStop(1, '#9b59ff00');
      paint();
    };

    const animate = (time: number) => {
      if (previousTime && time - previousTime < 24) {
        frame = requestAnimationFrame(animate);
        return;
      }
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.06) : 0;
      previousTime = time;
      elapsed += delta;

      const smoothing = 1 - Math.exp(-7 * delta);
      for (const axis of ['x', 'y'] as const) {
        const distance = target[axis] - parallax[axis];
        if (distance === 0) continue;
        parallax[axis] = Math.abs(distance) < 0.001 ? target[axis] : parallax[axis] + distance * smoothing;
        background.style.setProperty('--hero-parallax-' + axis, parallax[axis].toFixed(4));
      }

      paint();
      frame = requestAnimationFrame(animate);
    };

    const syncAnimation = () => {
      if (inView && !document.hidden && !preference.matches) {
        frame ||= requestAnimationFrame(animate);
        return;
      }
      cancelAnimationFrame(frame);
      frame = previousTime = 0;
    };

    const resetPointer = () => { target.x = target.y = 0; };
    const movePointer = (event: PointerEvent) => {
      if (preference.matches || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      target.x = 2 * (event.clientX - bounds.left) / bounds.width - 1;
      target.y = 2 * (event.clientY - bounds.top) / bounds.height - 1;
    };
    const onMotionChange = () => {
      if (preference.matches) {
        resetPointer();
        parallax.x = parallax.y = 0;
        background.style.removeProperty('--hero-parallax-x');
        background.style.removeProperty('--hero-parallax-y');
        paint();
      }
      syncAnimation();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    });
    const size = new ResizeObserver(resize);
    resize();
    size.observe(background);
    intersection.observe(background);
    window.addEventListener('resize', resize);
    hero.addEventListener('pointermove', movePointer, { passive: true });
    hero.addEventListener('pointerleave', resetPointer);
    document.addEventListener('visibilitychange', syncAnimation);
    preference.addEventListener('change', onMotionChange);

    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      size.disconnect();
      window.removeEventListener('resize', resize);
      hero.removeEventListener('pointermove', movePointer);
      hero.removeEventListener('pointerleave', resetPointer);
      document.removeEventListener('visibilitychange', syncAnimation);
      preference.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div ref={backgroundRef} className="hero-background" aria-hidden="true">
      <div className="grid-perspective"><div className="grid-plane" /></div>
      <canvas ref={canvasRef} className="hero-particles" />
    </div>
  );
}
