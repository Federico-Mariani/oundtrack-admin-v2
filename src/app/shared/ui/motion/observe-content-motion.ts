import { canRefreshText, enterContent, isEntranceTarget } from './content-entrance';

const pendingSelector = '[data-motion-pending]';
const groupSelector =
  'tr, article, fieldset, section, nav, [data-slot="modal-header"], [role="menu"]';

export function observeContentMotion(
  root: HTMLElement,
  scope: string,
  includeExisting = true,
): () => void {
  const running = new Map<HTMLElement, Animation>();
  const seen = new WeakSet<HTMLElement>();

  const play = (element: HTMLElement, delay: number, updated = false): void => {
    if (running.has(element) || element.matches(':focus-within')) return;
    const animation = enterContent(element, delay, updated);
    running.set(element, animation);
    const release = (): void => {
      if (running.get(element) === animation) running.delete(element);
    };
    animation.onfinish = release;
    animation.oncancel = release;
  };

  const visible = new IntersectionObserver(
    (entries) => {
      const groups = new Map<Element, { start: number; index: number }>();
      const ordered = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) =>
          a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        );
      for (const entry of ordered) {
        const element = entry.target;
        if (!(element instanceof HTMLElement) || !element.matches(pendingSelector)) continue;
        visible.unobserve(element);
        element.removeAttribute('data-motion-pending');
        const group = element.closest(groupSelector) ?? root;
        const sequence = groups.get(group) ?? { start: Math.min(96, groups.size * 24), index: 0 };
        const delay = sequence.start + Math.min(108, sequence.index * 18);
        groups.set(group, { start: sequence.start, index: sequence.index + 1 });
        play(element, delay);
      }
    },
    { rootMargin: '24px' },
  );

  const queue = (element: HTMLElement, replay = false): void => {
    if ((!replay && seen.has(element)) || !isEntranceTarget(element) || !element.closest(scope))
      return;
    seen.add(element);
    if (
      element.matches(':focus-within') ||
      element.closest('button:focus, a:focus') ||
      running.has(element)
    )
      return;
    element.setAttribute('data-motion-pending', '');
    visible.observe(element);
  };

  const settle = (element: HTMLElement): void => {
    if (element.matches(pendingSelector)) {
      visible.unobserve(element);
      element.removeAttribute('data-motion-pending');
    }
    running.get(element)?.cancel();
    running.delete(element);
  };

  const focus = (event: FocusEvent): void => {
    let element = event.target instanceof HTMLElement ? event.target : null;
    if (element?.matches('button, a, [role="combobox"], [role="menuitem"]')) {
      element.querySelectorAll<HTMLElement>('*').forEach(settle);
    }
    while (element && element !== root) {
      settle(element);
      element = element.parentElement;
    }
  };

  const scan = (branch: HTMLElement, replay = false): void => {
    if (!branch.isConnected) return;
    queue(branch, replay);
    for (const child of branch.querySelectorAll('*')) {
      if (child instanceof HTMLElement) queue(child, replay);
    }
  };

  const mutations = new MutationObserver((records) => {
    const branches = new Set<HTMLElement>();
    const changes = new Set<HTMLElement>();
    let detached = false;
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof HTMLElement) {
        if (record.target.dataset['motionOpen'] === 'true') scan(record.target, true);
      } else if (record.type === 'characterData') {
        if (record.target.parentElement) changes.add(record.target.parentElement);
      } else {
        for (const removed of record.removedNodes) {
          if (!(removed instanceof HTMLElement) || removed.isConnected) continue;
          settle(removed);
          detached = true;
          removed.querySelectorAll<HTMLElement>(pendingSelector).forEach(settle);
        }
        for (const added of record.addedNodes) {
          if (added instanceof HTMLElement) branches.add(added);
          else if (added instanceof SVGElement && added.parentElement?.matches('ng-icon'))
            changes.add(added.parentElement);
          else if (added.nodeType === Node.TEXT_NODE && added.parentElement)
            changes.add(added.parentElement);
        }
      }
    }
    if (detached) {
      for (const element of running.keys()) if (!element.isConnected) settle(element);
    }
    for (const branch of branches) {
      if (!branch.isConnected) continue;
      let parent = branch.parentElement;
      while (parent && !branches.has(parent)) parent = parent.parentElement;
      if (!parent) scan(branch);
    }
    for (const element of changes) {
      if (!element.isConnected || !canRefreshText(element) || element.matches(pendingSelector))
        continue;
      if (!seen.has(element)) queue(element);
      else if (isEntranceTarget(element)) play(element, 0, true);
    }
  });

  root.addEventListener('focusin', focus);
  mutations.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ['data-motion-open'],
  });
  if (includeExisting) scan(root);

  return () => {
    mutations.disconnect();
    visible.disconnect();
    root.removeEventListener('focusin', focus);
    root.querySelectorAll<HTMLElement>(pendingSelector).forEach(settle);
    for (const animation of running.values()) animation.cancel();
    running.clear();
  };
}
