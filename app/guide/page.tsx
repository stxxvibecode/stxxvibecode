"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { LessonCard } from "@/components/LessonCard";
import { api, getSession, useEventStream, usePolledFetch } from "@/lib/client";
import type { Lesson } from "@/lib/store";
import { GUIDE_CATEGORIES } from "@/lib/challenges";

type LessonsResponse = { lessons: Lesson[]; bookmarkedConnectionIds: string[] };

export default function GuidePage() {
  return (
    <AppShell active="/guide" requireSession={false}>
      <GuideInner />
    </AppShell>
  );
}

function GuideInner() {
  const [founderId, setFounderId] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setFounderId(getSession()?.id ?? null);
  }, []);

  const url = founderId
    ? `/api/lessons?founderId=${encodeURIComponent(founderId)}`
    : "/api/lessons";
  const { data, refetch } = usePolledFetch<LessonsResponse>(url, 20000);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (data) setBookmarked(new Set(data.bookmarkedConnectionIds));
  }, [data]);

  useEventStream(founderId, (event) => {
    if (event.type === "lesson:added") {
      refetch();
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 3500);
    }
  });

  const toggleBookmark = async (connectionId: string) => {
    if (!founderId) return;
    setBookmarked((prev) => {
      const next = new Set(prev);
      if (next.has(connectionId)) next.delete(connectionId);
      else next.add(connectionId);
      return next;
    });
    await api("/api/bookmarks", {
      method: "POST",
      body: JSON.stringify({ founderId, connectionId }),
    });
    refetch();
  };

  const lessons = data?.lessons ?? [];
  const visible = category ? lessons.filter((l) => l.category === category) : lessons;
  const countFor = (id: string) => lessons.filter((l) => l.category === id).length;

  return (
    <div className="py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black">Founder Survival Guide</h1>
          <p className="mt-1 text-sm text-ink-500">
            Written live by the founders in this room — {lessons.length} lesson
            {lessons.length === 1 ? "" : "s"} and growing.
          </p>
        </div>
        <Link
          href="/guide/final"
          className="shrink-0 rounded-full border-2 border-deep-800 bg-white px-3 py-1.5 text-xs font-extrabold text-deep-800 transition hover:bg-sand-100"
        >
          📕 Final guide
        </Link>
      </div>

      {justAdded && (
        <div className="mt-3 animate-pop rounded-xl bg-palm-100 px-3 py-2 text-sm font-bold text-palm-600">
          🌱 A new lesson was just added to the guide!
        </div>
      )}

      {/* Category filter */}
      <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button
          onClick={() => setCategory(null)}
          className={`shrink-0 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${
            !category ? "border-teal-600 bg-teal-600 text-white" : "border-sand-300 bg-white text-ink-700"
          }`}
        >
          All ({lessons.length})
        </button>
        {GUIDE_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(category === c.id ? null : c.id)}
            className={`shrink-0 rounded-full border-2 px-3 py-1.5 text-xs font-bold transition ${
              category === c.id
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-sand-300 bg-white text-ink-700"
            }`}
          >
            {c.emoji} {c.id} ({countFor(c.id)})
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {visible.map((lesson) => (
          <LessonCard
            key={lesson.connectionId}
            lesson={lesson}
            bookmarked={bookmarked.has(lesson.connectionId)}
            onToggleBookmark={founderId ? toggleBookmark : undefined}
          />
        ))}
        {visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sand-300 py-12 text-center">
            <div className="text-4xl">🏝️</div>
            <p className="mt-2 text-sm font-bold text-ink-700">No lessons here yet</p>
            <p className="text-xs text-ink-500">
              Every conversation in the room adds a page to this guide.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
