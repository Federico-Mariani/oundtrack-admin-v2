import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { PreviewMix } from '../../view-models/audio-mix.view-model';
import { AuditionAudio } from './audition-audio';

@Injectable()
export class RehearsalPlayer {
  private readonly current = signal(0);
  readonly position = this.current.asReadonly();
  private readonly active = signal(false);
  readonly playing = this.active.asReadonly();
  private readonly failed = signal(false);
  readonly unavailable = this.failed.asReadonly();
  private frame = 0;
  private generation = 0;
  private audio?: AuditionAudio;
  private startedAt = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.stop();
    });
  }

  async play(duration: () => number, mix?: () => PreviewMix): Promise<void> {
    if (this.active() || duration() <= 0) return;
    this.failed.set(false);
    this.active.set(true);
    if (this.current() >= duration()) this.current.set(0);
    const id = ++this.generation;
    try {
      if (mix) {
        const context = new AudioContext();
        try {
          this.audio = new AuditionAudio(context);
        } catch (error) {
          void context.close().catch(() => undefined);
          throw error;
        }
        await context.resume();
      }
      if (id !== this.generation) return;
      this.startedAt = performance.now() - this.current();
      const tick = (): void => {
        if (id !== this.generation) return;
        const now = Math.round(performance.now() - this.startedAt);
        if (now >= duration()) {
          this.stop();
          return;
        }
        this.current.set(now);
        try {
          if (mix) this.audio?.update(mix());
        } catch {
          this.fail();
          return;
        }
        this.frame = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      if (id === this.generation) this.fail();
    }
  }

  seek(time: number): void {
    this.stop();
    this.current.set(time);
  }

  stop(): void {
    this.generation++;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.audio?.close();
    this.audio = undefined;
    this.active.set(false);
    this.current.set(0);
  }

  private fail(): void {
    this.stop();
    this.failed.set(true);
  }
}
