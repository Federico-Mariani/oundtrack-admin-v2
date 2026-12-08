import { ImageFormat, type ImageFilePolicy } from '@shared/types/uploads/image-file-policy';
export const GAME_MODE_IMAGE_POLICY: ImageFilePolicy = {
  formats: [ImageFormat.Jpeg, ImageFormat.Png, ImageFormat.Webp],
  maxBytes: 10 * 1024 * 1024,
};
