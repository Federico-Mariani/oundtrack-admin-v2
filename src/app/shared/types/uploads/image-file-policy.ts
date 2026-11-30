import { IMAGE_MAX_BYTES, ImageContentType } from './image-policy';
export const ImageFormat = { ...ImageContentType, Webp: 'image/webp' } as const;
export type ImageFormat = (typeof ImageFormat)[keyof typeof ImageFormat];
export interface ImageFilePolicy {
  readonly formats: ReadonlyArray<ImageFormat>;
  readonly maxBytes: number;
}
export const DEFAULT_IMAGE_POLICY: ImageFilePolicy = {
  formats: [ImageFormat.Jpeg, ImageFormat.Png],
  maxBytes: IMAGE_MAX_BYTES,
};
const extensions: Record<ImageFormat, ReadonlyArray<string>> = {
  [ImageFormat.Jpeg]: ['.jpg', '.jpeg'],
  [ImageFormat.Png]: ['.png'],
  [ImageFormat.Webp]: ['.webp'],
};
export function matchesImagePolicy(
  file: { readonly name: string; readonly type: string; readonly size: number },
  policy: ImageFilePolicy,
): boolean {
  return (
    file.size > 0 &&
    file.size <= policy.maxBytes &&
    policy.formats.some(
      (type) =>
        type === file.type && extensions[type].some((ext) => file.name.toLowerCase().endsWith(ext)),
    )
  );
}
export function imageAccept(policy: ImageFilePolicy): string {
  return policy.formats.flatMap((type) => [...extensions[type], type]).join(',');
}
