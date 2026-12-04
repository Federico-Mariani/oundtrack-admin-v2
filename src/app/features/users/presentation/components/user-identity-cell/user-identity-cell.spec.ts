import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { UserIdentityCell } from './user-identity-cell';

describe(UserIdentityCell.name, () => {
  it('keeps the name as text and provides a named link to the selected player', async () => {
    await TestBed.configureTestingModule({
      imports: [UserIdentityCell],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(UserIdentityCell);
    fixture.componentRef.setInput('id', 'player-id');
    fixture.componentRef.setInput('avatarUrl', null);
    fixture.componentRef.setInput('username', 'MusicFan#123456');
    fixture.componentRef.setInput('actionLabel', 'Open record');
    fixture.componentRef.setInput('accessibleLabel', 'Open record: MusicFan#123456');
    fixture.detectChanges();

    const cell = fixture.nativeElement as HTMLElement;
    const link = cell.querySelector('a');
    expect(cell.querySelector('img')).toBeNull();
    expect(cell.querySelector('[data-slot="avatar-fallback"]')).not.toBeNull();
    expect(link?.getAttribute('href')).toBe('/users/player-id');
    expect(link?.getAttribute('aria-label')).toBe('Open record: MusicFan#123456');
    expect(link?.textContent.trim()).toBe('Open record');
    expect(cell.querySelector('[title="MusicFan#123456"]')?.closest('a')).toBeNull();
  });
});
