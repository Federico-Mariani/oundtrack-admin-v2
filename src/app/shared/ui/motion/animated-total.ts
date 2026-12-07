import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { gsap } from 'gsap';
import { animateOnEntry } from './animate-on-entry';

@Component({
  selector: 'app-animated-total',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  host: { class: 'inline-block' },
  template: `
    <span class="sr-only">{{ value() | number: '1.0-0' : locale() }}</span>
    <span aria-hidden="true">{{ displayed() | number: '1.0-0' : locale() }}</span>
  `,
})
export class AnimatedTotal {
  readonly value = input.required<number>();
  readonly locale = input.required<string>();
  private readonly progress = signal(1);
  protected readonly displayed = computed(() => Math.round(this.value() * this.progress()));

  constructor() {
    animateOnEntry(
      () => {
        const counter = { progress: 0 };
        this.progress.set(0);
        return gsap.to(counter, {
          progress: 1,
          delay: 0.16,
          duration: 0.85,
          ease: 'power2.out',
          paused: true,
          onUpdate: () => {
            this.progress.set(counter.progress);
          },
        });
      },
      () => {
        this.progress.set(1);
      },
    );
  }
}
