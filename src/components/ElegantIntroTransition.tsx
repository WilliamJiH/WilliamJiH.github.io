'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import styles from './ElegantIntroTransition.module.css';

const STARS = [
  [12.8, 31, 2.5], [15.6, 21, 1.5], [19.4, 36, 1.2], [25.7, 30.5, 1.7],
  [28.8, 43.5, 2.6], [34.9, 9.8, 1.4], [50.1, 31.2, 1.4], [57.8, 41.5, 2.2],
  [72.2, 37.9, 2.6], [76.6, 21.4, 2.1], [77.7, 36.8, 1.3], [82, 31, 1.4],
  [89.4, 33.1, 1.2], [71.3, 14.5, 1.1], [32.9, 24.3, 1.1], [63, 22.9, 1.1],
] as const;

export function ElegantIntroTransition() {
  const overlay = useRef<HTMLDivElement>(null);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const scene = overlay.current;
    if (!scene) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dismiss = () => setComplete(true);

    if (media.matches || window.location.hash || getComputedStyle(scene).visibility === 'hidden') {
      const frame = requestAnimationFrame(dismiss);
      return () => cancelAnimationFrame(frame);
    }

    const controller = new AbortController();
    const options = { signal: controller.signal };
    window.addEventListener('hashchange', dismiss, options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' || event.key === 'Tab') dismiss();
    }, options);
    media.addEventListener('change', event => { if (event.matches) dismiss(); }, options);
    scene.addEventListener('animationend', event => {
      if (event.target === scene) dismiss();
    }, options);
    return () => controller.abort();
  }, []);

  if (complete) return null;

  return (
    <div
      ref={overlay}
      className={styles.scene}
      aria-hidden="true"
      onPointerMove={({ currentTarget, clientX, clientY }) => {
        currentTarget.style.setProperty('--light-x', `${(clientX / currentTarget.clientWidth - 0.5) * 20}px`);
        currentTarget.style.setProperty('--light-y', `${(clientY / currentTarget.clientHeight - 0.5) * 14}px`);
      }}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty('--light-x');
        currentTarget.style.removeProperty('--light-y');
      }}
    >
      <div className={styles.atmosphere} />
      <div className={styles.planet} />
      <div className={styles.stars}>
        {STARS.map(([x, y, size], index) => (
          <i key={x} style={{
            left: x + '%',
            top: y + '%',
            width: size,
            animationDelay: -index * 0.33 + 's',
          } as CSSProperties} />
        ))}
      </div>

      <div className={styles.axes}>
        <i /><i /><i /><i />
      </div>
      <div className={styles.dial} />

      <div className={styles.status}>
        <p className={styles.title}>Loading</p>
        <p className={styles.caption}>Syncing modules...</p>
        <div className={styles.progress}>
          <span className={styles.track}><i className={styles.fill} /></span>
        </div>
      </div>

      <div className={styles.frame}>
        <i className={styles.topCorner} /><i className={styles.topCorner} />
        <i className={styles.bottomCorner} /><i className={styles.bottomCorner} />
        <span className={styles.mark}><i /><i /><i /></span>
        <span className={`${styles.readout} ${styles.established}`}>Est. MMXXVI</span>
        <span className={`${styles.readout} ${styles.sync}`}>System sync</span>
        <span className={`${styles.readout} ${styles.version}`}>v3.1.0</span>
      </div>
    </div>
  );
}
