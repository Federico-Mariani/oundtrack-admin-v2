import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-media-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block overflow-hidden bg-muted' },
  template: `
    @if (visible()) {
      <img
        [src]="src()"
        [alt]="alt()"
        class="h-full w-full motion-safe:transition-opacity motion-safe:duration-200"
        [class.opacity-0]="!loaded()"
        (load)="loaded.set(true)"
        [class.object-cover]="!contain()"
        [class.object-contain]="contain()"
        (error)="failedUrl.set(src())"
      />
    } @else if (alt()) {
      <span
        class="flex h-full items-center justify-center p-4 text-center text-xs text-muted-foreground"
        >{{ fallback() }}</span
      >
    }
  `,
})
export class MediaImage {
  readonly src = input<string | null | undefined>();
  readonly alt = input('');
  readonly fallback = input('');
  readonly contain = input(false);
  protected readonly loaded = linkedSignal({ source: this.src, computation: () => false });
  protected readonly failedUrl = signal<string | null | undefined>(undefined);
  protected readonly visible = computed(() => !!this.src() && this.src() !== this.failedUrl());
}
