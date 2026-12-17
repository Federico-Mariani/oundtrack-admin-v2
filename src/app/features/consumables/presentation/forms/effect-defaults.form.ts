import type { ProgramSchema } from '../../domain/models/effect-definition.model';
import { isProgramObject, type ProgramObject } from '../../domain/models/effect-program.model';
import {
  defaultProgramValue,
  resolveSchema,
  satisfiesSchema,
} from '../../domain/policies/effect-program-schema.policy';

export const EffectOperation = {
  Gain: 'audio.gain',
  Speed: 'audio.speed',
  Tremolo: 'audio.tremolo',
  LowPass: 'audio.lowPass',
  HighPass: 'audio.highPass',
  Telephone: 'audio.telephone',
  Echo: 'audio.echo',
  Pitch: 'audio.pitch',
  Blur: 'poster.blur',
  Mirror: 'poster.mirror',
  Opacity: 'poster.opacity',
  Desaturate: 'poster.desaturate',
  Pixelate: 'poster.pixelate',
  Crop: 'poster.crop',
  Reveal: 'poster.reveal',
  IconOpacity: 'hints.iconOpacity',
  ImageBlur: 'hints.imageBlur',
  MaskWords: 'hints.maskWords',
  FrameTiles: 'hints.frameTiles',
  ActorCrop: 'hints.actorCrop',
  Shorten: 'timer.shorten',
  Blackout: 'choices.blackout',
  Shuffle: 'choices.shuffle',
  HideDigits: 'timer.hideDigits',
  HideProgress: 'timer.hideProgress',
} as const;

const crop = { zoom: 2, x: 0.5, y: 0.5 };
const suggestions: Readonly<Record<string, ProgramObject>> = {
  [EffectOperation.Gain]: { value: 0.35 },
  [EffectOperation.Speed]: { value: 0.75 },
  [EffectOperation.Tremolo]: { depth: 0.7, periodMs: 400 },
  [EffectOperation.LowPass]: { value: 700 },
  [EffectOperation.HighPass]: { value: 1800 },
  [EffectOperation.Echo]: { delayMs: 350, feedback: 0.6, mix: 0.5 },
  [EffectOperation.Pitch]: { value: -4 },
  [EffectOperation.Blur]: { value: 0.85 },
  [EffectOperation.Opacity]: { value: 0.3 },
  [EffectOperation.Desaturate]: { value: 1 },
  [EffectOperation.Pixelate]: { columns: 12 },
  [EffectOperation.Crop]: crop,
  [EffectOperation.Reveal]: { steps: 6 },
  [EffectOperation.IconOpacity]: { value: 0.25 },
  [EffectOperation.ImageBlur]: { value: 0.75 },
  [EffectOperation.FrameTiles]: { rows: 3, columns: 3 },
  [EffectOperation.ActorCrop]: crop,
  [EffectOperation.Shorten]: { byMs: 2000 },
  [EffectOperation.Blackout]: { unlockAfterMs: 1500, revealEveryMs: 500 },
};

function applySuggestions(
  root: ProgramSchema,
  schema: ProgramSchema,
  initial: ProgramObject,
  suggested: ProgramObject,
): ProgramObject {
  const fields = resolveSchema(root, schema).properties;
  return Object.fromEntries(
    Object.entries(initial).map(([key, original]) => {
      const field = fields?.[key];
      const proposed = suggested[key];
      return [
        key,
        field && Object.hasOwn(suggested, key) && satisfiesSchema(root, field, proposed)
          ? proposed
          : original,
      ];
    }),
  );
}

export function initialEffect(
  root: ProgramSchema,
  schema: ProgramSchema,
  operation: string,
): ProgramObject {
  const initial = defaultProgramValue(root, schema);
  if (!isProgramObject(initial)) return {};
  const suggested = suggestions[operation] ?? {};
  const params = schema.properties?.['params'];
  if (!params || !isProgramObject(initial['params']))
    return applySuggestions(root, schema, initial, suggested);
  const durationMs =
    operation === EffectOperation.Echo || operation === EffectOperation.Blur ? 8000 : 4000;
  return {
    ...applySuggestions(root, schema, initial, { durationMs }),
    params: applySuggestions(root, params, initial['params'], suggested),
  };
}
