import { Directive, input } from '@angular/core';
import { gsap } from 'gsap';
import { animateOnEntry } from './animate-on-entry';

const entrances = {
  panel: { y: 14, duration: 0.46 },
  heading: { y: 12, filter: 'blur(7px)', duration: 0.58 },
  sidebar: { x: -24, duration: 0.55 },
  rail: { x: 14, duration: 0.5 },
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
        opacity: 0,
        ease: 'power3.out',
        stagger: Math.min(0.065, 0.3 / Math.max(1, items.length)),
        delay: this.revealDelay(),
        paused: true,
      });
    });
  }
}
