"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { LessonCard } from "@/components/LessonCard";
import { api, getSession, usePolledFetch } from "@/lib/client";
import type { Lesson, MeState } from "@/lib/store";

type LessonsResponse = { lessons: Lesson[]; bookmarkedConnectionIds: string[] };

export default function KitPage() {
  return (
    <AppShell active="/kit">
      <KitInner />
    </AppShell>
  );
}

function KitInner() {
  const [founderId, setFounderId] = useState<string | null>(null);
  useEffect(() => {
    setFounderId(getSession()?.id ?? null);
  }, []);

  const { data: me } = usePolledFetch<MeState>(
    founderId ? `/api/me?id=${encodeURIComponent(founderId)}` : null,
    30000
  );
  const { data: allLessons, refetch } = usePolledFetch<LessonsResponse>(
    founderId ? `/api/lessons?founderId=${encodeURIComponent(founderId)}` : null,
    30000
  );

  if (!me || !allLessons) {
    return (
      <div className="flex h-64 items-center justify-center text-3xl">
        <span className="animate-float">🎒</span>
      </div>
    );
  }

  const bookmarkedSet = new Set(allLessons.bookmarkedConnectionIds);
  const collectedIds = new Set(me.collectedLessons.map((l) => l.connectionId));
  const saved = allLessons.lessons.filter(
    (l) => bookmarkedSet.has(l.connectionId) && !collectedIds.has(l.connectionId)
  );

  const toggleBookmark = async (connectionId: string) => {
    if (!founderId) return;
    await api("/api/bookmarks", {
      method: "POST",
      body: JSON.stringify({ founderId, connectionId }),
    });
    refetch();
  };

  return (
    <div className="py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black">Your Survival Kit 🎒</h1>
          <p className="mt-1 text-sm text-ink-500">
            The lessons you&apos;re taking home from today&apos;s conversations.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print shrink-0 rounded-full border-2 border-deep-800 bg-white px-3 py-1.5 text-xs font-extrabold text-deep-800 transition hover:bg-sand-100"
        >
          🖨️ Take it home
        </button>
      </div>

      {/* Kit summary */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: "Lessons collected", value: me.collectedLessons.length, emoji: "📜" },
          { label: "Lessons saved", value: bookmarkedSet.size, emoji: "🔖" },
          { label: "Founders you helped", value: me.taughtCount, emoji: "🌟" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-sand-200 bg-white p-3 text-center shadow-card"
          >
            <div className="text-xl">{stat.emoji}</div>
            <div className="font-display text-2xl font-black">{stat.value}</div>
            <div className="text-[11px] font-bold leading-tight text-ink-500">{stat.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-6 font-display text-lg font-black">From your conversations</h2>
      <div className="mt-3 space-y-3">
        {me.collectedLessons.map((lesson) => (
          <LessonCard
            key={lesson.connectionId}
            lesson={lesson}
            bookmarked={bookmarkedSet.has(lesson.connectionId)}
            onToggleBookmark={toggleBookmark}
          />
        ))}
        {me.collectedLessons.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sand-300 py-10 text-center">
            <div className="text-4xl">🧭</div>
            <p className="mt-2 text-sm font-bold text-ink-700">Nothing collected yet</p>
            <Link href="/hunt" className="mt-1 inline-block text-xs font-bold text-teal-700 underline">
              Head to your hunt and start a conversation →
            </Link>
          </div>
        )}
      </div>

      <h2 className="mt-6 font-display text-lg font-black">Saved from the shared guide</h2>
      <div className="mt-3 space-y-3">
        {saved.map((lesson) => (
          <LessonCard
            key={lesson.connectionId}
            lesson={lesson}
            bookmarked
            onToggleBookmark={toggleBookmark}
          />
        ))}
        {saved.length === 0 && (
          <p className="rounded-2xl border border-dashed border-sand-300 py-6 text-center text-xs text-ink-500">
            Browse the <Link href="/guide" className="font-bold text-teal-700 underline">Survival Guide</Link> and
            tap 🔖 on lessons worth keeping.
          </p>
        )}
      </div>
    </div>
  );
}
