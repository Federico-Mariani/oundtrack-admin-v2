import { AudioCardLayout } from '@shared/ui/audio-card/audio-card-layout';
import { AudioCardSkeleton } from '@shared/ui/media-detail-skeleton/audio-card-skeleton';
import { provideTranslocoScope, TranslocoDirective } from '@jsverse/transloco';
import { catalogAudioTranslationsLoader } from '../../i18n/catalog-audio-translations.loader';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCloudUpload,
  lucideEllipsis,
  lucideInfo,
  lucideLanguages,
  lucideListPlus,
  lucideLoaderCircle,
  lucideMusic2,
  lucidePause,
  lucidePlay,
  lucideReplace,
  lucideVolume2,
  lucideVolumeX,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { IconButton } from '@shared/ui/icon-button/icon-button';
import { HlmSlider } from '@spartan-ng/helm/slider';
import type { SoundtrackTrackModel } from '@shared/types/catalog/soundtrack-track.model';

@Component({
  selector: 'app-soundtrack-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container/player block min-w-0' },
  imports: [
    AudioCardLayout,
    AudioCardSkeleton,
    TranslocoDirective,
    NgIcon,
    HlmButton,
    IconButton,
    HlmSlider,
  ],
  providers: [
    provideTranslocoScope({ scope: 'catalogAudio', loader: catalogAudioTranslationsLoader }),
    provideIcons({
      lucideEllipsis,
      lucidePlay,
      lucidePause,
      lucideInfo,
      lucideVolume2,
      lucideVolumeX,
      lucideLoaderCircle,
      lucideMusic2,
      lucideLanguages,
      lucideReplace,
      lucideCloudUpload,
      lucideListPlus,
    }),
  ],
  templateUrl: './soundtrack-player.html',
})
export class SoundtrackPlayer {
  readonly track = input.required<SoundtrackTrackModel>();
  readonly soundtrackId = input.required<string>();
  readonly playbackStarted = output<HTMLAudioElement>();
  readonly reload = output();
  readonly editLanguages = output();
  readonly uploadAudio = output();
  readonly manageAudio = output();
  private readonly destroyRef = inject(DestroyRef);
  private readonly audio = viewChild<ElementRef<HTMLAudioElement>>('audio');
  protected readonly failed = signal(false);
  protected readonly playing = signal(false);
  protected readonly buffering = signal(false);
  protected readonly playPending = signal(false);
  protected readonly currentTime = signal([0]);
  protected readonly duration = signal(0);
  protected readonly muted = signal(false);
  protected readonly showActions = signal(false);
  protected readonly actionsId = computed(
    () => 'track-actions-' + this.soundtrackId() + '-' + this.track().id,
  );
  protected readonly showInfo = signal(false);
  protected readonly infoId = computed(
    () => 'track-info-' + this.soundtrackId() + '-' + this.track().id,
  );
  private readonly source = computed(() => this.track().path);

  constructor() {
    effect(() => {
      const path = this.source();
      this.failed.set(!path);
      this.playing.set(false);
      this.buffering.set(false);
      this.currentTime.set([0]);
      this.duration.set(0);
    });
    this.destroyRef.onDestroy(() => {
      this.audio()?.nativeElement.pause();
    });
  }
  protected toggleActions(): void {
    this.showActions.update((open) => !open);
    if (!this.showActions()) this.showInfo.set(false);
  }

  protected async togglePlayback(): Promise<void> {
    const audio = this.audio()?.nativeElement;
    if (!audio || this.playPending()) {
      return;
    }
    if (!audio.paused) {
      audio.pause();
      return;
    }
    this.playPending.set(true);
    try {
      await audio.play();
      if (this.destroyRef.destroyed) {
        audio.pause();
      }
    } catch (error: unknown) {
      if (
        !this.destroyRef.destroyed &&
        !(error instanceof DOMException && error.name === 'AbortError')
      ) {
        this.mediaError();
      }
    } finally {
      if (!this.destroyRef.destroyed) {
        this.playPending.set(false);
      }
    }
  }
  protected started(audio: HTMLAudioElement): void {
    this.playing.set(true);
    this.playbackStarted.emit(audio);
  }
  protected paused(): void {
    this.playing.set(false);
    this.buffering.set(false);
  }
  protected updateTime(audio: HTMLAudioElement): void {
    this.currentTime.set([Number.isFinite(audio.currentTime) ? audio.currentTime : 0]);
    this.duration.set(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0);
  }
  protected seek(values: ReadonlyArray<number>): void {
    const audio = this.audio()?.nativeElement;
    const position = values[0];
    if (!audio || this.duration() <= 0 || !Number.isFinite(position)) {
      return;
    }
    audio.currentTime = Math.max(0, Math.min(this.duration(), position));
    this.updateTime(audio);
  }
  protected toggleMute(): void {
    const audio = this.audio()?.nativeElement;
    if (!audio) {
      return;
    }
    if (audio.volume === 0) {
      audio.volume = 1;
      audio.muted = false;
    } else {
      audio.muted = !audio.muted;
    }
    this.updateVolume(audio);
  }
  protected updateVolume(audio: HTMLAudioElement): void {
    this.muted.set(audio.muted || audio.volume === 0);
  }
  protected mediaError(): void {
    this.audio()?.nativeElement.pause();
    this.failed.set(true);
    this.playing.set(false);
    this.buffering.set(false);
  }
  protected formatTime(seconds: number): string {
    const total = Math.max(0, Math.floor(seconds));
    return `${String(Math.floor(total / 60))}:${String(total % 60).padStart(2, '0')}`;
  }
}
