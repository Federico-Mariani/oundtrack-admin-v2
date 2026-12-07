import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { HlmAvatar, HlmAvatarFallback } from '@spartan-ng/helm/avatar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUserRound } from '@ng-icons/lucide';

@Component({
  selector: 'app-avatar',
  templateUrl: './avatar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarFallback, HlmAvatar, NgIcon],
  providers: [provideIcons({ lucideUserRound })],
})
export class Avatar {
  readonly source = input.required<string | null>();
  readonly alt = input.required<string>();
  readonly size = input<'default' | 'sm' | 'lg' | 'fill'>('default');
  readonly loading = input<'eager' | 'lazy'>('eager');
  protected readonly sources = computed(() => {
    const source = this.source();
    return source ? [source] : [];
  });
  protected readonly imageLoaded = linkedSignal({ source: this.source, computation: () => false });
}
