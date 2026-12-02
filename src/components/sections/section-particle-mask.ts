export type ParticlePoint = { x: number; y: number };

const MASK_SCALE = 0.5;

function paintText(context: CanvasRenderingContext2D, element: Element, origin: number, bottom: number) {
  const cursor = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = cursor.nextNode(); node; node = cursor.nextNode()) {
    const text = node.textContent ?? '';
    if (!node.parentElement || !text.trim()) continue;
    const style = getComputedStyle(node.parentElement);
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    context.textBaseline = 'middle';
    for (const word of text.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const box = range.getBoundingClientRect();
      if (box.bottom <= origin || box.top >= bottom || box.width === 0) continue;
      const label = style.textTransform === 'uppercase' ? word[0].toUpperCase() : word[0];
      context.fillText(label, box.left, box.top - origin + box.height / 2);
    }
  }
}

/** Read the visible typography, panel edges and artwork into a low-resolution silhouette. */
export function sampleSection(
  section: HTMLElement,
  content: HTMLElement,
  width: number,
  height: number,
  limit: number,
): ParticlePoint[] {
  const top = section.getBoundingClientRect().top;
  const origin = top + Math.max(0, Math.min(-top, section.offsetHeight - height));
  const bottom = origin + height;
  const mask = document.createElement('canvas');
  mask.width = Math.ceil(width * MASK_SCALE);
  mask.height = Math.ceil(height * MASK_SCALE);
  const context = mask.getContext('2d', { willReadFrequently: true });
  if (!context) return [];

  context.scale(MASK_SCALE, MASK_SCALE);
  context.lineWidth = 2;
  context.strokeStyle = '#ffffffb0';
  for (const panel of content.querySelectorAll('.portfolio-panel, .tech-panel li, .experience-timeline li')) {
    const box = panel.getBoundingClientRect();
    if (!box.width || box.bottom <= origin || box.top >= bottom) continue;
    if (panel.matches('.tech-panel li, .experience-timeline li')) {
      context.beginPath();
      context.moveTo(box.left, box.top - origin);
      context.lineTo(box.right, box.top - origin);
      context.stroke();
    } else {
      context.strokeRect(box.left, box.top - origin, box.width, box.height);
    }
  }

  context.fillStyle = '#fff';
  for (const label of content.querySelectorAll('h1, h2, h3, p, .tech-panel li, .hero-actions a')) {
    if (label.getClientRects().length) paintText(context, label, origin, bottom);
  }

  const map = content.querySelector<HTMLCanvasElement>('.experience-map canvas');
  if (map) {
    const box = map.getBoundingClientRect();
    if (box.width && box.height && box.bottom > origin && box.top < bottom) {
      context.drawImage(map, box.left, box.top - origin, box.width, box.height);
    }
  }

  context.strokeStyle = '#fff';
  for (const shape of content.querySelectorAll<SVGGeometryElement>('.project-art :is(path, rect, circle, ellipse)')) {
    const bounds = shape.getBoundingClientRect();
    const matrix = shape.getScreenCTM();
    if (!matrix || bounds.bottom < origin || bounds.top > bottom) continue;
    const length = shape.getTotalLength();
    const steps = Math.max(2, Math.ceil(length / 4));
    context.beginPath();
    for (let index = 0; index <= steps; index++) {
      const point = shape.getPointAtLength(length * index / steps).matrixTransform(matrix);
      if (index === 0) context.moveTo(point.x, point.y - origin);
      else context.lineTo(point.x, point.y - origin);
    }
    context.stroke();
  }

  const pixels = context.getImageData(0, 0, mask.width, mask.height).data;
  const edges: ParticlePoint[] = [];
  const washes: ParticlePoint[] = [];
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const alpha = pixels[(y * mask.width + x) * 4 + 3];
      if (alpha < 22) continue;
      const point = { x: x / MASK_SCALE, y: y / MASK_SCALE + origin - top };
      if (alpha >= 95) edges.push(point);
      else if ((x * 3 + y * 5) % 7 === 0) washes.push(point);
    }
  }
  const washLimit = Math.min(washes.length, Math.floor(limit * 0.27));
  const take = (points: ParticlePoint[], count: number) => Array.from(
    { length: Math.min(points.length, count) },
    (_, index) => points[Math.floor((index + 0.5) * points.length / Math.min(points.length, count))],
  );
  return [...take(edges, limit - washLimit), ...take(washes, washLimit)]
    .sort((a, b) => a.x - b.x || a.y - b.y);
}
