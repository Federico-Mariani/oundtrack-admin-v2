import { isImageFile } from '@app/core/uploads/image-validation';
import { CONSUMABLE_ICON_POLICY } from '../domain/policies/consumable-icon-policy';
describe('Consumable icon file validation', () => {
  it('accepts WebP only with a matching MIME, name and signature, without widening the default policy', async () => {
    const good = new File(['RIFFxxxxWEBP'], 'icon.webp', { type: 'image/webp' });
    expect(await isImageFile(good, CONSUMABLE_ICON_POLICY)).toBe(true);
    expect(await isImageFile(good)).toBe(false);
    for (const file of [
      new File(['broken bytes'], 'icon.webp', { type: 'image/webp' }),
      new File(['RIFFxxxxWEBP'], 'icon.png', { type: 'image/webp' }),
      new File([new Uint8Array(2097153)], 'icon.png', { type: 'image/png' }),
      new File(['jpeg'], 'icon.jpg', { type: 'image/jpeg' }),
    ])
      expect(await isImageFile(file, CONSUMABLE_ICON_POLICY)).toBe(false);
  });
});
