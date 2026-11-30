import { ImageFormat, type ImageFilePolicy } from '@shared/types/uploads/image-file-policy';
export const CONSUMABLE_ICON_POLICY: ImageFilePolicy = {
  formats: [ImageFormat.Png, ImageFormat.Webp],
  maxBytes: 2097152,
};
