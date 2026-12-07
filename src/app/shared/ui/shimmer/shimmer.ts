import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeleton } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-shimmer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [HlmSkeleton],
  host: { 'aria-hidden': 'true' },
  template: '',
})
export class Shimmer {}
