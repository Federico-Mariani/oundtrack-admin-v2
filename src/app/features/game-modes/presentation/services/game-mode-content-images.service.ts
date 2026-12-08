import { computed, inject, Injectable, InjectionToken, type Provider } from '@angular/core';
import { ImageSelection } from '@app/core/uploads/image-selection';
import { IMAGE_SELECTION_POLICY } from '@app/core/uploads/image-selection-policy.token';
import { GAME_MODE_IMAGE_POLICY } from '../../domain/policies/game-mode-image.policy';
import { GameModeLanguage } from '../../domain/models/game-mode-info.model';

const IT_IMAGE = new InjectionToken<ImageSelection>('Game mode Italian image');
const EN_IMAGE = new InjectionToken<ImageSelection>('Game mode English image');

@Injectable()
export class GameModeContentImages {
  readonly byLanguage = {
    [GameModeLanguage.Italian]: inject(IT_IMAGE),
    [GameModeLanguage.English]: inject(EN_IMAGE),
  };

  readonly keys = computed(() => ({
    [GameModeLanguage.Italian]: this.byLanguage[GameModeLanguage.Italian].fileKey(),
    [GameModeLanguage.English]: this.byLanguage[GameModeLanguage.English].fileKey(),
  }));

  readonly checking = computed(() =>
    Object.values(this.byLanguage).some((entry) => entry.checking()),
  );
  readonly invalid = computed(() =>
    Object.values(this.byLanguage).some((entry) => entry.invalid() || entry.multiple()),
  );
  readonly dirty = computed(() => Object.values(this.keys()).some((key) => key !== null));

  reset(): void {
    for (const selection of Object.values(this.byLanguage)) selection.remove();
  }
}

export const GAME_MODE_CONTENT_IMAGES_PROVIDERS: Array<Provider> = [
  { provide: IT_IMAGE, useClass: ImageSelection },
  { provide: EN_IMAGE, useClass: ImageSelection },
  { provide: IMAGE_SELECTION_POLICY, useValue: GAME_MODE_IMAGE_POLICY },
  GameModeContentImages,
];
