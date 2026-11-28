import api from '@/services/api.service';

export type TrainingTrack = 'equipment_sales' | 'drug_sales' | 'first_aid';

export interface TrainingCourseSummary {
  id: string;
  track: TrainingTrack;
  title: string;
  summary: string;
  durationMinutes: number;
  passScore: number;
  validityDays: number;
  lessonCount: number;
  questionCount: number;
}

export interface TrainingLesson {
  title: string;
  points: string[];
}

export interface TrainingQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface TrainingCourse extends TrainingCourseSummary {
  lessons: TrainingLesson[];
  quiz: TrainingQuestion[];
}

export interface TrainingCertificate {
  id: string;
  courseId: string;
  courseTitle: string;
  track: TrainingTrack;
  holderName: string;
  score: number;
  issuedAt: string;
  expiresAt: string;
  valid: boolean;
}

export interface TrainingAttemptResult {
  courseId: string;
  score: number;
  passScore: number;
  passed: boolean;
  correct: number;
  total: number;
  feedback: Array<{ questionId: string; correct: boolean; explanation: string }>;
  certificate: TrainingCertificate | null;
}

/** Training courses, optionally for one track. */
export const fetchTrainingCourses = (track?: TrainingTrack) =>
  api
    .get<TrainingCourseSummary[]>('/training/courses', { params: track ? { track } : {} })
    .then((r) => r.data);

/** A course with its lessons and quiz questions (answers stay on the server). */
export const fetchTrainingCourse = (id: string) =>
  api.get<TrainingCourse>(`/training/courses/${id}`).then((r) => r.data);

/**
 * Submit quiz answers (one option index per question). Requires the wallet
 * sign-in; a pass issues or renews a certificate.
 */
export const submitTrainingAttempt = (id: string, answers: number[]) =>
  api
    .post<TrainingAttemptResult>(`/training/courses/${id}/attempts`, { answers })
    .then((r) => r.data);
