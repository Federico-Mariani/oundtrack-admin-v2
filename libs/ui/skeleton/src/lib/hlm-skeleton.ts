import { Directive } from '@angular/core';
import { classes } from '@spartan-ng/helm/utils';

@Directive({
  selector: '[hlmSkeleton],hlm-skeleton',
  host: {
    'data-slot': 'skeleton',
  },
})
export class HlmSkeleton {
  constructor() {
    classes(
      () =>
        'relative block overflow-hidden rounded-md bg-foreground/[0.065] animate-placeholder motion-safe:after:absolute motion-safe:after:inset-0 motion-safe:after:animate-sweep motion-safe:after:bg-linear-to-r motion-safe:after:from-transparent motion-safe:after:via-foreground/[0.045] motion-safe:after:to-transparent',
    );
  }
}
