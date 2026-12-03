import { clipDragDuration, snapTimelinePosition } from './timeline-snap';

describe('Timeline grid snapping', () => {
  it('rounds visible divisions to whole milliseconds', () => {
    expect(snapTimelinePosition(78, 62.5)).toBe(63);
    expect(snapTimelinePosition(112, 62.5)).toBe(125);
  });

  it('snaps the right edge, even when the clip starts between grid lines', () => {
    expect(clipDragDuration(134, 81, 19, 62.5, false)).toBe(169);
  });

  it('preserves click-only drags and allows precise unsnapped changes', () => {
    expect(clipDragDuration(134, 81, 0, 62.5, false)).toBe(134);
    expect(clipDragDuration(134, 81, 19, 62.5, true)).toBe(153);
  });
});
