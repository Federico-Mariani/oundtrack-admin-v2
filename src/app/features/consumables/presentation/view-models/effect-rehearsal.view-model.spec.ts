import { effectTimelineView } from './effect-timeline.view-model';
import {
  maskedExample,
  rehearsalFrame,
  soloTimeline,
  unlockedAnswers,
} from './effect-rehearsal.view-model';
import { previewArtwork } from './sample-artwork.view-model';
import { previewMix } from './audio-mix.view-model';

describe('Consumable rehearsal', () => {
  const echo = {
    op: 'audio.echo',
    durationMs: 1000,
    params: { delayMs: 350, feedback: 0.6, mix: 0.5 },
  };
  const blur = { op: 'poster.blur', durationMs: 500, params: { value: 0.75 } };
  const gain = (value: number, durationMs = 500) => ({
    op: 'audio.gain',
    durationMs,
    params: { value },
  });

  it('uses the trigger offset, waits, concurrent windows and the longest branch', () => {
    const { clips } = effectTimelineView(
      { sequence: [{ waitMs: 250 }, { parallel: [echo, blur] }, gain(0.5)] },
      100,
    );
    const at = (time: number) => rehearsalFrame(clips, time);
    expect(previewMix(at(349)).echo).toBeNull();
    expect(previewMix(at(350)).echo).toMatchObject({ delay: 0.35, feedback: 0.6, mix: 0.5 });
    expect(previewArtwork(at(849), false).filter).toContain('blur(12px)');
    expect(previewArtwork(at(850), false).filter).toContain('blur(0px)');
    expect(previewMix(at(1349)).gain).toBe(1);
    expect(previewMix(at(1350))).toMatchObject({ gain: 0.5, echo: null });
    expect(previewMix(at(1850)).gain).toBe(1);
  });

  it('resolves conflicts in authored order and restores audio after protection', () => {
    const { clips } = effectTimelineView(
      {
        parallel: [
          { sequence: [{ waitMs: 100 }, gain(0.2)] },
          gain(0.75),
          { op: 'defense.protect', durationMs: 300, params: { group: 'audio' } },
        ],
      },
      0,
    );
    expect(previewMix(rehearsalFrame(clips, 150)).gain).toBe(1);
    expect(previewMix(rehearsalFrame(clips, 300)).gain).toBe(0.75);
    expect(previewMix(rehearsalFrame(clips, 500)).gain).toBe(0.2);
  });

  it('modulates from the start of tremolo without coupling pitch and tempo', () => {
    const { clips } = effectTimelineView(
      {
        parallel: [
          { op: 'audio.speed', durationMs: 1000, params: { value: 0.5 } },
          { op: 'audio.pitch', durationMs: 1000, params: { value: 5 } },
          { op: 'audio.tremolo', durationMs: 1000, params: { periodMs: 400, depth: 0.8 } },
          gain(0.5),
        ],
      },
      100,
    );
    expect(previewMix(rehearsalFrame(clips, 100))).toMatchObject({
      speed: 0.5,
      pitch: 5,
      gain: 0.5,
    });
    expect(previewMix(rehearsalFrame(clips, 300)).gain).toBeCloseTo(0.1);
  });

  it('restores a frame in checkerboard order and reveals the poster in equal strips', () => {
    const { clips } = effectTimelineView(
      {
        parallel: [
          { op: 'hints.frameTiles', durationMs: 1000, params: { rows: 2, columns: 2 } },
          { op: 'poster.reveal', durationMs: 1000, params: { steps: 4 } },
        ],
      },
      0,
    );
    const halfway = rehearsalFrame(clips, 250);
    expect(previewArtwork(halfway, true).covered).toEqual([false, true, true, false]);
    expect(previewArtwork(halfway, false).reveal).toBe(0.5);
    expect(previewArtwork(rehearsalFrame(clips, 750), true).covered).toEqual([]);
  });

  it('handles zero-based Unicode hint indexes without counting punctuation', () => {
    const { clips } = soloTimeline({
      op: 'hints.maskWords',
      durationMs: 2000,
      params: { wordIndexes: [0, 2, 90] },
    });
    expect(maskedExample('L’eroe, è tornato!', clips[0])).toBe('•••, è •••!');
  });

  it('supports flat assignment rules, including simultaneous answer unlocks', () => {
    const { clips } = soloTimeline({
      op: 'choices.blackout',
      unlockAfterMs: 500,
      revealEveryMs: 200,
    });
    expect(unlockedAnswers(clips[0], 499)).toBe(0);
    expect(unlockedAnswers(clips[0], 700)).toBe(2);
    const all = soloTimeline({ op: 'choices.blackout', unlockAfterMs: 500, revealEveryMs: 0 });
    expect(unlockedAnswers(all.clips[0], 500)).toBe(4);
  });

  it('keeps elapsed time cuts after their instant and ignores future cuts', () => {
    const { clips } = effectTimelineView(
      { sequence: [{ op: 'timer.shorten', durationMs: 0, params: { byMs: 2000 } }, echo] },
      150,
    );
    expect(rehearsalFrame(clips, 149).cut).toBe(0);
    expect(rehearsalFrame(clips, 150).cut).toBe(2000);
    expect(rehearsalFrame(clips, 800).cut).toBe(2000);
  });
});
