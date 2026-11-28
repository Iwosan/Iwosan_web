import { allAnswered, groupByTrack, trackLabel } from '@/lib/training';
import type { TrainingCourseSummary } from '@/services/training.service';

function course(id: string, track: TrainingCourseSummary['track']): TrainingCourseSummary {
  return {
    id,
    track,
    title: id,
    summary: '',
    durationMinutes: 10,
    passScore: 70,
    validityDays: 365,
    lessonCount: 1,
    questionCount: 3,
  };
}

describe('training helpers', () => {
  it('groups courses by track in a fixed order and drops empty tracks', () => {
    const groups = groupByTrack([
      course('first-aid', 'first_aid'),
      course('equipment', 'equipment_sales'),
    ]);

    expect(groups.map((group) => group.track)).toEqual(['equipment_sales', 'first_aid']);
    expect(groups[1]?.courses.map((item) => item.id)).toEqual(['first-aid']);
  });

  it('only allows submitting once every question is answered', () => {
    expect(allAnswered([0, 1, 2], 3)).toBe(true);
    expect(allAnswered([0, null, 2], 3)).toBe(false);
    expect(allAnswered([0, 1], 3)).toBe(false);
  });

  it('labels each track', () => {
    expect(trackLabel('drug_sales')).toBe('Selling orthodox and native drugs');
    expect(trackLabel('first_aid')).toBe('First aid');
  });
});
