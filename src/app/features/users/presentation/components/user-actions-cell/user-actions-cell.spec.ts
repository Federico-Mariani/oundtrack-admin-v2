import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { UserActionsCell } from './user-actions-cell';

describe(UserActionsCell.name, () => {
  it('provides a named link to the selected player', async () => {
    await TestBed.configureTestingModule({
      imports: [UserActionsCell],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(UserActionsCell);
    fixture.componentRef.setInput('id', 'player-id');
    fixture.componentRef.setInput('label', 'Open');
    fixture.componentRef.setInput('accessibleLabel', 'Open record: MusicFan#123456');
    fixture.detectChanges();

    const cell = fixture.nativeElement as HTMLElement;
    const link = cell.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/users/player-id');
    expect(link?.getAttribute('aria-label')).toBe('Open record: MusicFan#123456');
    expect(link?.textContent.trim()).toBe('Open');
  });
});
