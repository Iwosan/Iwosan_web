'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Clock, GraduationCap } from 'lucide-react';
import { groupByTrack } from '@/lib/training';
import { fetchTrainingCourses } from '@/services/training.service';

export default function TrainingPage() {
  const {
    data: courses = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['training-courses'],
    queryFn: () => fetchTrainingCourses(),
  });

  return (
    <main className="max-w-5xl mx-auto px-5 sm:px-8 py-24">
      <h1 className="flex items-center gap-2 text-3xl font-bold text-text-1">
        <GraduationCap className="w-7 h-7" aria-hidden /> Iwosan Training
      </h1>
      <p className="mt-2 max-w-2xl text-text-2">
        Short courses for sellers and medical personnel. Finish the lessons, pass the quiz, and earn
        a certificate that buyers and employers can check.
      </p>

      {isLoading && <p className="mt-8 text-text-2">Loading courses…</p>}
      {isError && <p className="mt-8 text-red-400">Could not load courses. Try again later.</p>}

      {groupByTrack(courses).map((group) => (
        <section key={group.track} className="mt-10">
          <h2 className="text-xl font-semibold text-text-1">{group.label}</h2>
          <p className="text-sm text-text-2">{group.description}</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {group.courses.map((course) => (
              <li key={course.id}>
                <Link href={`/training/${course.id}`} className="card block p-5 hover:opacity-90">
                  <h3 className="font-semibold text-text-1">{course.title}</h3>
                  <p className="mt-2 text-sm text-text-2">{course.summary}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-3 text-xs text-text-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden /> {course.durationMinutes} min
                    </span>
                    <span>
                      {course.lessonCount} lessons · {course.questionCount} questions
                    </span>
                    <span>Pass mark {course.passScore}%</span>
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
