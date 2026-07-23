"use client";

import type { Lesson } from "@/lib/store";
import { challengeById, GUIDE_CATEGORIES } from "@/lib/challenges";
import { Avatar } from "./Avatar";

export function LessonCard({
  lesson,
  bookmarked,
  onToggleBookmark,
  showCollector = false,
}: {
  lesson: Lesson;
  bookmarked?: boolean;
  onToggleBookmark?: (connectionId: string) => void;
  showCollector?: boolean;
}) {
  const challenge = challengeById(lesson.challengeId);
  const category = GUIDE_CATEGORIES.find((c) => c.id === lesson.category);

  return (
    <article className="animate-rise rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sand-100 px-2.5 py-1 text-[11px] font-bold text-ink-700">
          {category?.emoji} {lesson.category}
          <span className="text-ink-300">·</span>
          <span className="text-ink-500">{challenge?.title}</span>
        </span>
        {onToggleBookmark && (
          <button
            onClick={() => onToggleBookmark(lesson.connectionId)}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark this lesson"}
            className={`shrink-0 rounded-full px-2 py-1 text-lg transition hover:scale-110 ${
              bookmarked ? "" : "opacity-40 grayscale hover:opacity-70"
            }`}
            title={bookmarked ? "Saved to your kit" : "Save to your kit"}
          >
            🔖
          </button>
        )}
      </div>

      <blockquote className="mt-3 border-l-[3px] border-teal-500 pl-3 font-display text-[15px] font-semibold leading-snug text-ink-900">
        “{lesson.biggestLesson}”
      </blockquote>

      {(lesson.whatTheyDid || lesson.doDifferently) && (
        <div className="mt-3 space-y-2 text-[13px] leading-snug text-ink-700">
          {lesson.whatTheyDid && (
            <p>
              <span className="font-bold text-ink-900">What they did:</span> {lesson.whatTheyDid}
            </p>
          )}
          {lesson.doDifferently && (
            <p>
              <span className="font-bold text-ink-900">Would do differently:</span>{" "}
              {lesson.doDifferently}
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-sand-100 pt-3">
        <div className="flex items-center gap-2 text-xs text-ink-500">
          {lesson.teacher ? (
            <>
              <Avatar emoji={lesson.teacher.avatarEmoji} color={lesson.teacher.avatarColor} size="sm" />
              <span>
                <span className="font-bold text-ink-700">{lesson.teacher.name}</span>
                {" · "}
                {lesson.teacher.company}
              </span>
            </>
          ) : (
            <span className="italic">A founder in the room 🎭</span>
          )}
          {showCollector && (
            <span className="text-ink-300">— collected by {lesson.collectorName}</span>
          )}
        </div>
        {lesson.bookmarkCount > 0 && (
          <span className="text-xs font-bold text-ink-500" title="Times saved to a survival kit">
            🔖 {lesson.bookmarkCount}
          </span>
        )}
      </div>
    </article>
  );
}
