import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimelineEventRail } from './timeline-event-rail';

@Component({
  selector: 'app-timeline-event-rail-test',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TimelineEventRail],
  template: `
    <app-timeline-event-rail
      [events]="[
        { label: 'Start of question', icon: 'lucideMusic2' },
        { label: 'Hint unlocked', icon: 'lucideLightbulb' },
      ]"
      [selectedIndex]="selectedIndex()"
      label="Timeline events"
      (eventSelected)="selectedIndex.set($event)"
    >
      <button railActions type="button">Add event</button>
    </app-timeline-event-rail>
  `,
})
class TimelineEventRailTest {
  protected readonly selectedIndex = signal(0);
}

describe('Timeline event rail', () => {
  it('marks the active event, switches it on click and keeps actions outside the scrolling group', async () => {
    const fixture = TestBed.createComponent(TimelineEventRailTest);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const group = host.querySelector<HTMLElement>('[role="group"][aria-label="Timeline events"]')!;
    const start = group.querySelector<HTMLButtonElement>('[data-timeline-stage="0"]')!;
    const hint = group.querySelector<HTMLButtonElement>('[data-timeline-stage="1"]')!;
    const add = host.querySelector<HTMLButtonElement>('[railActions]')!;

    expect(start.getAttribute('aria-pressed')).toBe('true');
    expect(hint.getAttribute('aria-pressed')).toBe('false');
    expect(group.contains(add)).toBe(false);
    expect(start.querySelector('ng-icon[aria-hidden=true] svg')).not.toBeNull();
    expect(hint.querySelector('ng-icon[aria-hidden=true] svg')).not.toBeNull();

    hint.click();
    await fixture.whenStable();
    expect(start.getAttribute('aria-pressed')).toBe('false');
    expect(hint.getAttribute('aria-pressed')).toBe('true');
  });
});
