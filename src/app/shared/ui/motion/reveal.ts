import { Directive, input } from '@angular/core';
import { gsap } from 'gsap';
import { animateOnEntry } from './animate-on-entry';

const entrances = {
  panel: { y: 8, duration: 0.31 },
  heading: { y: 8, duration: 0.36 },
  sidebar: { x: -16, duration: 0.38 },
  rail: { x: 10, duration: 0.32 },
  graph: { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.75 },
  columns: { scaleY: 0, svgOrigin: '0 100', duration: 0.48 },
} satisfies Record<string, gsap.TweenVars>;

@Directive({ selector: '[appReveal]' })
export class Reveal {
  readonly appReveal = input<keyof typeof entrances>('panel');
  readonly revealDelay = input(0);

  constructor() {
    animateOnEntry((element) => {
      const items = element.querySelectorAll(':scope > [data-reveal-item]');
      return gsap.from(items.length ? Array.from(items) : element, {
        ...entrances[this.appReveal()],
        opacity: 0.25,
        ease: 'power3.out',
        stagger: Math.min(0.035, 0.16 / Math.max(1, items.length)),
        delay: this.revealDelay(),
        paused: true,
      });
    });
  }
}
