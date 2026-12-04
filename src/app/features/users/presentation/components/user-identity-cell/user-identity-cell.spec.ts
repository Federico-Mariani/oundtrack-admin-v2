import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { UserIdentityCell } from './user-identity-cell';

describe(UserIdentityCell.name, () => {
  it('shows a plain username and a placeholder when no avatar is available', () => {
    const fixture = TestBed.createComponent(UserIdentityCell);
    fixture.componentRef.setInput('avatarUrl', null);
    fixture.componentRef.setInput('username', 'MusicFan#123456');
    fixture.detectChanges();

    const cell = fixture.nativeElement as HTMLElement;
    expect(cell.querySelector('[data-slot="avatar-fallback"]')).not.toBeNull();
    expect(cell.querySelector('img, a')).toBeNull();
    expect(cell.querySelector('[title="MusicFan#123456"]')?.textContent.trim()).toBe(
      'MusicFan#123456',
    );
  });
});
