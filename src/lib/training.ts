import type { TrainingCourseSummary, TrainingTrack } from '@/services/training.service';

export const TRACKS: Array<{ track: TrainingTrack; label: string; description: string }> = [
  {
    track: 'equipment_sales',
    label: 'Selling medical equipment',
    description: 'Genuine devices, safe handover, and clean, working rentals.',
  },
  {
    track: 'drug_sales',
    label: 'Selling orthodox and native drugs',
    description: 'Spot fakes, store medicines correctly and respect prescription rules.',
  },
  {
    track: 'first_aid',
    label: 'First aid',
    description: 'What to do first for common diseases and emergencies.',
  },
];

export function trackLabel(track: TrainingTrack): string {
  return TRACKS.find((item) => item.track === track)?.label ?? track;
}

/** Courses grouped under each track, in the order of {@link TRACKS}. */
export function groupByTrack(courses: TrainingCourseSummary[]) {
  return TRACKS.map((item) => ({
    ...item,
    courses: courses.filter((course) => course.track === item.track),
  })).filter((group) => group.courses.length > 0);
}

/** `true` once every question has a selected option. */
export function allAnswered(answers: Array<number | null>, questionCount: number): boolean {
  return answers.length === questionCount && answers.every((answer) => answer !== null);
}
