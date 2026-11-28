'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Award, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { ensureApiSession } from '@/lib/anchor';
import { allAnswered, trackLabel } from '@/lib/training';
import {
  fetchTrainingCourse,
  submitTrainingAttempt,
  type TrainingAttemptResult,
} from '@/services/training.service';
import { useWalletStore } from '@/store/useWalletStore';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TrainingCoursePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { toast } = useToast();
  const { publicKey, walletType } = useWalletStore();
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrainingAttemptResult | null>(null);

  const {
    data: course,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['training-course', id],
    queryFn: () => fetchTrainingCourse(id as string),
    enabled: Boolean(id),
  });

  const questionCount = course?.quiz.length ?? 0;
  const selected = answers.length === questionCount ? answers : Array(questionCount).fill(null);
  const ready = allAnswered(selected, questionCount);

  function choose(questionIndex: number, optionIndex: number) {
    const next = [...selected];
    next[questionIndex] = optionIndex;
    setAnswers(next);
  }

  async function handleSubmit() {
    if (!course || !publicKey || !ready) return;
    setSubmitting(true);
    setError(null);
    try {
      await ensureApiSession(publicKey);
      const graded = await submitTrainingAttempt(course.id, selected as number[]);
      setResult(graded);
      toast(
        graded.passed ? 'Passed — certificate issued.' : 'Not passed yet. Review and try again.',
        graded.passed ? 'success' : 'error',
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : ((err as { message?: string })?.message ?? 'Could not submit the quiz.');
      setError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  function retry() {
    setResult(null);
    setAnswers([]);
  }

  return (
    <main className="max-w-3xl mx-auto px-5 sm:px-8 py-24">
      <Link
        href="/training"
        className="inline-flex items-center gap-1.5 text-sm text-text-2 hover:text-text-1"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden /> All courses
      </Link>

      {isLoading && <p className="mt-8 text-text-2">Loading course…</p>}
      {isError && <p className="mt-8 text-red-400">Could not load this course.</p>}

      {course && (
        <article className="mt-6 space-y-8">
          <header>
            <p className="text-xs text-text-3">{trackLabel(course.track)}</p>
            <h1 className="text-2xl font-bold text-text-1">{course.title}</h1>
            <p className="mt-2 text-text-2">{course.summary}</p>
            {course.track === 'first_aid' && (
              <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                This course does not replace hands-on first-aid training. In an emergency in
                Nigeria, call 112.
              </p>
            )}
          </header>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-text-1">Lessons</h2>
            {course.lessons.map((lesson, index) => (
              <div key={lesson.title} className="card p-5">
                <h3 className="font-semibold text-text-1">
                  {index + 1}. {lesson.title}
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text-2">
                  {lesson.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-text-1">
              Quiz{' '}
              <span className="text-sm font-normal text-text-3">
                (pass mark {course.passScore}%)
              </span>
            </h2>

            {course.quiz.map((question, questionIndex) => {
              const feedback = result?.feedback[questionIndex];
              return (
                <fieldset key={question.id} className="card p-5" disabled={Boolean(result)}>
                  <legend className="sr-only">Question {questionIndex + 1}</legend>
                  <p className="font-medium text-text-1">
                    {questionIndex + 1}. {question.question}
                  </p>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={option}
                        className="flex cursor-pointer items-start gap-2 text-sm text-text-2"
                      >
                        <input
                          type="radio"
                          name={question.id}
                          checked={selected[questionIndex] === optionIndex}
                          onChange={() => choose(questionIndex, optionIndex)}
                          className="mt-1"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                  {feedback && (
                    <p
                      className={`mt-3 flex items-start gap-1.5 text-sm ${feedback.correct ? 'text-green-400' : 'text-red-400'}`}
                    >
                      {feedback.correct ? (
                        <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" aria-hidden />
                      ) : (
                        <XCircle className="mt-0.5 w-4 h-4 shrink-0" aria-hidden />
                      )}
                      <span>
                        {feedback.correct ? 'Correct. ' : 'Not quite. '}
                        {feedback.explanation}
                      </span>
                    </p>
                  )}
                </fieldset>
              );
            })}

            {error && <p className="text-sm text-red-400">{error}</p>}

            {!result &&
              (!publicKey ? (
                <Link href="/login" className="btn-primary inline-flex">
                  Connect a wallet to take the quiz
                </Link>
              ) : walletType === 'passkey' ? (
                <p className="text-sm text-amber-300">
                  The quiz needs a Freighter wallet for now; passkey wallets cannot sign in to the
                  API yet.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={!ready || submitting}
                  className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden />}
                  {ready ? 'Submit answers' : 'Answer every question to submit'}
                </button>
              ))}

            {result && (
              <div
                role="status"
                className={`rounded-lg border p-4 ${result.passed ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'}`}
              >
                <p className="text-lg font-bold text-text-1">
                  {result.score}% — {result.passed ? 'Passed' : 'Not passed'}
                </p>
                <p className="text-sm text-text-2">
                  {result.correct} of {result.total} correct; the pass mark is {result.passScore}%.
                </p>
                {result.certificate && (
                  <p className="mt-3 flex items-start gap-2 text-sm text-green-400">
                    <Award className="mt-0.5 w-4 h-4 shrink-0" aria-hidden />
                    Certificate issued to {result.certificate.holderName}, valid until{' '}
                    {formatDate(result.certificate.expiresAt)}.
                  </p>
                )}
                {!result.passed && (
                  <button type="button" onClick={retry} className="btn-secondary mt-3">
                    Try again
                  </button>
                )}
              </div>
            )}
          </section>
        </article>
      )}
    </main>
  );
}
