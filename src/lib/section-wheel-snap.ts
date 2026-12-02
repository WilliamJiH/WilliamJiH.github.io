const SCROLL_IDLE_MS = 145;
const MIN_VISIBLE_FRACTION = 0.18;

export function bindSectionWheelSnap(sections: HTMLElement[], signal: AbortSignal) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let direction = 0;
  let timer = 0;

  const cancel = () => {
    window.clearTimeout(timer);
    direction = 0;
  };

  const settle = () => {
    const travel = direction;
    cancel();
    if (!travel || document.querySelector('dialog[open]')) return;

    const viewportTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const viewportBottom = window.innerHeight;
    const viewportHeight = viewportBottom - viewportTop;
    const minimumVisible = viewportHeight * MIN_VISIBLE_FRACTION;
    let offset: number | undefined;

    for (let index = 1; index < sections.length; index++) {
      const boundary = sections[index].getBoundingClientRect().top;
      if (boundary <= viewportTop + 1 || boundary >= viewportBottom - 1) continue;

      if (travel > 0 && viewportBottom - boundary >= minimumVisible) {
        // A fast wheel gesture can expose more than one short section.
        offset = boundary - viewportTop;
      } else if (travel < 0 && index > 1 && boundary - viewportTop >= minimumVisible) {
        const previous = sections[index - 1].getBoundingClientRect();
        // Align the visible end of long sections so their content remains scrollable in either direction.
        offset = previous.height > viewportHeight + 1
          ? previous.bottom - viewportBottom
          : previous.top - viewportTop;
        break;
      }
    }

    if (offset === undefined || offset * travel <= 1) return;
    window.scrollBy({ top: offset, behavior: preference.matches ? 'instant' : 'smooth' });
  };

  const schedule = () => {
    window.clearTimeout(timer);
    if (direction) timer = window.setTimeout(settle, SCROLL_IDLE_MS);
  };

  const options = { passive: true, signal };
  window.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)
      || document.querySelector('dialog[open]')) return;
    direction = Math.sign(event.deltaY);
    schedule();
  }, options);
  window.addEventListener('scroll', schedule, options);
  window.addEventListener('hashchange', cancel, options);
  window.addEventListener('resize', cancel, options);
  document.addEventListener('pointerdown', cancel, options);
  document.addEventListener('keydown', cancel, options);
  document.addEventListener('visibilitychange', cancel, options);
  signal.addEventListener('abort', cancel, { once: true });
}
