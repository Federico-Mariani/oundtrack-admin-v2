import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimelineEventOverflow } from './timeline-event-overflow';

@Component({
  selector: 'app-timeline-event-overflow-test',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TimelineEventOverflow],
  template: `
    <div
      appTimelineEventOverflow
      #overflow="timelineEventOverflow"
      [attr.data-more]="overflow.hasMore()"
    >
      <span>Events</span>
    </div>
  `,
})
class TimelineEventOverflowTest {}

describe('Timeline event overflow', () => {
  it('only fades the trailing edge when more than one pixel remains', async () => {
    const fixture = TestBed.createComponent(TimelineEventOverflowTest);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const viewport = host.querySelector<HTMLElement>('[data-more]')!;
    const scroll = async (clientWidth: number, scrollWidth: number, scrollLeft: number) => {
      for (const [key, value] of Object.entries({ clientWidth, scrollWidth, scrollLeft }))
        Object.defineProperty(viewport, key, { value, configurable: true });
      viewport.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
      return viewport.getAttribute('data-more');
    };

    expect(await scroll(320, 320, 0)).toBe('false');
    expect(await scroll(320, 500, 60)).toBe('true');
    expect(await scroll(320, 500, 179.4)).toBe('false');
    expect(await scroll(320, 500, 0)).toBe('true');
    expect(await scroll(0, 500, 0)).toBe('false');
  });
});
