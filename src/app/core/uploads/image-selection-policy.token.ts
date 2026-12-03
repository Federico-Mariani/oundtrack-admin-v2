import { InjectionToken } from '@angular/core';
import {
  DEFAULT_IMAGE_POLICY,
  type ImageFilePolicy,
} from '@shared/types/uploads/image-file-policy';
export const IMAGE_SELECTION_POLICY = new InjectionToken<ImageFilePolicy>(
  'Image selection policy',
  { factory: () => DEFAULT_IMAGE_POLICY },
);
