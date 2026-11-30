import {
  DEFAULT_IMAGE_POLICY,
  ImageFormat,
  matchesImagePolicy,
  type ImageFilePolicy,
} from '@shared/types/uploads/image-file-policy';
export async function isImageFile(
  file: File,
  policy: ImageFilePolicy = DEFAULT_IMAGE_POLICY,
): Promise<boolean> {
  if (!matchesImagePolicy(file, policy)) return false;
  const bytes = await new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) resolve(new Uint8Array(reader.result));
      else reject(new Error('Invalid image bytes'));
    };
    reader.onerror = () => {
      reject(new Error('Unable to read image', { cause: reader.error }));
    };
    reader.readAsArrayBuffer(file.slice(0, 12));
  });
  if (file.type === ImageFormat.Webp)
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
    );
  return file.type === ImageFormat.Jpeg
    ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    : [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte);
}
