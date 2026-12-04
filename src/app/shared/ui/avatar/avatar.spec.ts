import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Avatar } from './avatar';

describe(Avatar.name, () => {
  it('keeps the placeholder until the current image loads and restores it on failure or removal', async () => {
    await TestBed.configureTestingModule({ imports: [Avatar] }).compileComponents();
    const fixture = TestBed.createComponent(Avatar);
    const host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('alt', 'Player avatar');
    fixture.componentRef.setInput('source', null);
    fixture.detectChanges();

    const placeholder = host.querySelector('[data-slot="avatar-fallback"]');
    expect(placeholder?.getAttribute('aria-label')).toBe('Player avatar');
    expect(host.querySelector('img')).toBeNull();

    fixture.componentRef.setInput('source', '/first.png');
    fixture.detectChanges();
    const first = host.querySelector('img');
    expect(first?.classList.contains('invisible')).toBe(true);
    first?.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(first?.classList.contains('invisible')).toBe(false);
    expect(placeholder?.getAttribute('aria-hidden')).toBe('true');

    fixture.componentRef.setInput('source', '/second.png');
    fixture.detectChanges();
    const second = host.querySelector('img');
    expect(second?.getAttribute('src')).toBe('/second.png');
    expect(second?.classList.contains('invisible')).toBe(true);
    second?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(placeholder?.hasAttribute('aria-hidden')).toBe(false);

    fixture.componentRef.setInput('source', null);
    fixture.detectChanges();
    expect(host.querySelector('img')).toBeNull();
  });
});
