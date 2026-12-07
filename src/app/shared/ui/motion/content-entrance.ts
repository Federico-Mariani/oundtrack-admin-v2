const surfaces =
  'article, tr[data-row-id], :is(div,section,aside).rounded-md:not([appReveal]), [data-slot="card"], [data-slot="tabs-list"], [data-slot="input-group"], [data-slot="progress"], [role="alert"]';
const controls =
  'button, a[href], input, textarea, select, [role="combobox"], [role="option"], [role="menuitem"], [role="slider"]';
const artwork = 'img, ng-icon, [data-slot="avatar-fallback"]';
const visualElements = [controls, artwork, surfaces].join(',');
const excluded =
  '.sr-only, [data-slot="skeleton"], .animate-placeholder, [data-motion-open="false"], script, style, template, [data-motion="off"]';
const headings = 'h1, h2, h3, h4, h5, h6, legend';
const movingText = [headings, 'p, label, dt, dd, li, strong'].join(',');

export function isEntranceTarget(element: HTMLElement): boolean {
  if (!element.matches(visualElements) && !hasDirectText(element)) return false;
  return !element.closest(excluded) && !element.matches('input[type="hidden"]');
}

function hasDirectText(element: HTMLElement): boolean {
  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return true;
  }
  return false;
}

export function canRefreshText(element: HTMLElement): boolean {
  return !element.closest(
    '[data-live-value], app-animated-total, [contenteditable], [role="progressbar"]',
  );
}

function entryFrame(element: HTMLElement, updated: boolean): Keyframe {
  const frame = { offset: 0, opacity: updated ? 0.58 : 0 };
  if (element.matches(surfaces)) return { ...frame, opacity: 0.36 };
  if (element.matches('ng-icon')) return { ...frame, scale: 0.88 };
  if (element.matches(headings)) return { ...frame, translate: '0 6px', filter: 'blur(1.5px)' };
  if (element.matches(movingText)) return { ...frame, translate: updated ? '0 2px' : '0 4px' };
  return frame;
}

export function enterContent(element: HTMLElement, delay: number, updated = false): Animation {
  return element.animate([entryFrame(element, updated)], {
    id: 'content-entrance',
    duration: updated ? 160 : 300,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    delay,
    fill: 'backwards',
  });
}
