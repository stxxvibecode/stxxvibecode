"use client";

import Link from "next/link";
import { usePolledFetch } from "@/lib/client";
import type { Lesson } from "@/lib/store";
import { GUIDE_CATEGORIES } from "@/lib/challenges";

type LessonsResponse = { lessons: Lesson[]; bookmarkedConnectionIds: string[] };

const TOP_PER_CATEGORY = 3;

export default function FinalGuidePage() {
  const { data } = usePolledFetch<LessonsResponse>("/api/lessons", 60000);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center text-4xl">
        <span className="animate-float">📕</span>
      </div>
    );
  }

  const lessons = data.lessons;
  const sections = GUIDE_CATEGORIES.map((category) => {
    // "Strongest" = most saved by the room, then most recent; identical
    // insights (e.g. two people capturing the same story) collapse to one.
    const seen = new Set<string>();
    const top = lessons
      .filter((l) => l.category === category.id)
      .sort((a, b) => b.bookmarkCount - a.bookmarkCount || b.completedAt - a.completedAt)
      .filter((l) => {
        const key = l.biggestLesson.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, TOP_PER_CATEGORY);
    return { category, lessons: top };
  }).filter((s) => s.lessons.length > 0);

  const contributors = new Set(
    lessons.flatMap((l) => (l.teacher ? [l.teacher.name] : []))
  );

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="no-print mb-6 flex items-center justify-between">
        <Link href="/guide" className="text-sm font-bold text-teal-700 underline">
          ← Back to the live guide
        </Link>
        <button
          onClick={() => window.print()}
          className="rounded-full bg-deep-800 px-4 py-2 text-sm font-extrabold text-white"
        >
          🖨️ Print / Save as PDF
        </button>
      </div>

      {/* Cover */}
      <div className="rounded-3xl bg-deep-900 px-8 py-12 text-center text-white">
        <div className="text-6xl">🏝️</div>
        <h1 className="mt-4 font-display text-4xl font-black leading-tight">
          The Founder Survival Guide
        </h1>
        <p className="mt-3 text-sm font-bold text-water-300">
          {lessons.length} lessons · collected live from {contributors.size}+ founders in one room
        </p>
        <p className="mx-auto mt-6 max-w-md font-display text-lg italic leading-snug text-water-300">
          “Every founder has survived something another founder is currently facing.”
        </p>
      </div>

      {sections.map(({ category, lessons: sectionLessons }) => (
        <section key={category.id} className="mt-10">
          <div className="flex items-center gap-3 border-b-2 border-sand-200 pb-2">
            <span className="text-3xl">{category.emoji}</span>
            <div>
              <h2 className="font-display text-2xl font-black">{category.id}</h2>
              <p className="text-xs font-bold text-ink-500">{category.blurb}</p>
            </div>
          </div>
          <div className="mt-4 space-y-5">
            {sectionLessons.map((lesson, i) => (
              <div key={lesson.connectionId} className="flex gap-4">
                <div className="font-display text-3xl font-black text-sand-300">{i + 1}</div>
                <div className="min-w-0 flex-1">
                  <blockquote className="font-display text-lg font-semibold leading-snug">
                    “{lesson.biggestLesson}”
                  </blockquote>
                  {lesson.whatTheyDid && (
                    <p className="mt-1.5 text-sm leading-snug text-ink-700">
                      <strong>What they did:</strong> {lesson.whatTheyDid}
                    </p>
                  )}
                  {lesson.doDifferently && (
                    <p className="mt-1 text-sm leading-snug text-ink-700">
                      <strong>With hindsight:</strong> {lesson.doDifferently}
                    </p>
                  )}
                  <p className="mt-1.5 text-xs font-bold text-ink-500">
                    {lesson.teacher
                      ? `${lesson.teacher.name} · ${lesson.teacher.company}`
                      : "A founder in the room"}
                    {lesson.bookmarkCount > 0 && ` · saved by ${lesson.bookmarkCount}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {sections.length === 0 && (
        <p className="mt-10 text-center text-sm text-ink-500">
          The guide is still being written — check back as conversations happen.
        </p>
      )}

      <footer className="mt-12 border-t-2 border-sand-200 pt-6 text-center text-xs font-bold text-ink-500">
        Written together at Founders Island Hunt 🏝️ — go build something worth surviving for.
      </footer>
    </div>
  );
}
