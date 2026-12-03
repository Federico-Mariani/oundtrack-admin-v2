import { TestBed } from '@angular/core/testing';
import { ConsumableArtwork } from './consumable-artwork';

describe('Consumable artwork', () => {
  it('uses a stable placeholder until a signed URL is available and after a load error', async () => {
    const fixture = TestBed.createComponent(ConsumableArtwork);
    const root = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(root.querySelector('ng-icon')).not.toBeNull();

    fixture.componentRef.setInput('src', 'https://media.example.test/icon.png?Signature=first');
    await fixture.whenStable();
    const image = root.querySelector('img')!;
    expect(image.getAttribute('loading')).toBe('lazy');
    expect(image.getAttribute('alt')).toBe('');
    image.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('ng-icon')).not.toBeNull();

    const renewed = 'https://media.example.test/icon.png?Signature=renewed';
    fixture.componentRef.setInput('src', renewed);
    fixture.componentRef.setInput('prominent', true);
    await fixture.whenStable();
    expect(root.querySelector('img')?.getAttribute('src')).toBe(renewed);
    expect(root.querySelector('img')?.getAttribute('loading')).toBe('eager');
  });
});
