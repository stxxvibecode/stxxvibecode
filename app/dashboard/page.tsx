"use client";

import { useEffect, useState } from "react";
import { useEventStream, usePolledFetch } from "@/lib/client";
import type { StatsState } from "@/lib/store";
import { challengeById, GUIDE_CATEGORIES } from "@/lib/challenges";
import { areaById } from "@/lib/islands";

export default function DashboardPage() {
  const { data: stats, refetch } = usePolledFetch<StatsState>("/api/stats", 10000);
  const [pulse, setPulse] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin.replace(/^https?:\/\//, ""));
  }, []);

  useEventStream(null, (event) => {
    if (event.type === "lesson:added" || event.type === "founder:joined") {
      refetch();
      setPulse(true);
      setTimeout(() => setPulse(false), 1500);
    }
  });

  if (!stats) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-deep-900 text-5xl">
        <span className="animate-float">🏝️</span>
      </div>
    );
  }

  const maxArea = Math.max(1, ...stats.areaActivity.map((a) => a.completed));
  const maxFacing = Math.max(1, ...stats.commonChallenges.map((c) => c.count));

  return (
    <div className="min-h-screen bg-deep-900 px-6 py-6 text-white lg:px-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`text-4xl ${pulse ? "animate-pop" : ""}`}>🏝️</span>
          <div>
            <h1 className="font-display text-3xl font-black leading-none tracking-tight">
              Founders Island Hunt
            </h1>
            <p className="mt-1 text-sm font-bold text-water-300">
              Live · every conversation writes the Survival Guide
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-right">
          <p className="text-[11px] font-bold uppercase tracking-widest text-water-300">Join the hunt</p>
          <p className="font-display text-lg font-bold">{origin}</p>
        </div>
      </div>

      {/* Stat tiles */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Founders ashore", value: stats.founders, emoji: "⛵" },
          { label: "Connections made", value: stats.connectionsMade, emoji: "🤝" },
          { label: "Challenges completed", value: stats.challengesCompleted, emoji: "🚩" },
          { label: "Lessons shared", value: stats.lessonsShared, emoji: "📜" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur"
          >
            <div className="text-2xl">{stat.emoji}</div>
            <div className="mt-1 font-display text-5xl font-black tabular-nums">{stat.value}</div>
            <div className="mt-1 text-sm font-bold text-water-300">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Island activity */}
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5">
          <h2 className="font-display text-lg font-bold">Most active island areas</h2>
          <p className="text-xs text-water-300">Challenges completed per area</p>
          <div className="mt-4 space-y-3">
            {[...stats.areaActivity]
              .sort((a, b) => b.completed - a.completed)
              .map(({ areaId, completed }) => {
                const area = areaById(areaId)!;
                return (
                  <div key={areaId}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-bold">
                        {area.emoji} {area.name}
                      </span>
                      <span className="font-bold tabular-nums text-water-300">{completed}</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-water-300 transition-all duration-700"
                        style={{ width: `${(completed / maxArea) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Common challenges */}
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5">
          <h2 className="font-display text-lg font-bold">What founders here are facing</h2>
          <p className="text-xs text-water-300">The room&apos;s most common current challenges</p>
          <div className="mt-4 space-y-3">
            {stats.commonChallenges.map(({ challengeId, count }) => {
              const c = challengeById(challengeId);
              if (!c) return null;
              return (
                <div key={challengeId}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold">
                      {c.emoji} {c.experienceLabel}
                    </span>
                    <span className="font-bold tabular-nums text-water-300">{count}</span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-sunshine-500 transition-all duration-700"
                      style={{ width: `${(count / maxFacing) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {stats.commonChallenges.length === 0 && (
              <p className="text-sm text-water-300">Waiting for founders to join…</p>
            )}
          </div>
          <p className="mt-4 rounded-xl bg-white/10 px-3 py-2 text-xs leading-snug text-water-300">
            💡 Someone in this room has survived every one of these. Go find them.
          </p>
        </div>

        {/* Recently unlocked insights */}
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5">
          <h2 className="font-display text-lg font-bold">Recently unlocked insights</h2>
          <p className="text-xs text-water-300">Fresh from conversations in the room</p>
          <div className="mt-4 space-y-3">
            {stats.recentLessons.slice(0, 5).map((lesson) => {
              const cat = GUIDE_CATEGORIES.find((c) => c.id === lesson.category);
              return (
                <div
                  key={lesson.connectionId}
                  className="animate-rise rounded-2xl bg-white/10 p-3"
                >
                  <p className="text-[11px] font-bold text-water-300">
                    {cat?.emoji} {lesson.category}
                  </p>
                  <p className="mt-1 font-display text-sm font-semibold leading-snug">
                    “{lesson.biggestLesson}”
                  </p>
                  <p className="mt-1.5 text-[11px] text-water-300">
                    {lesson.teacher ? `— ${lesson.teacher.name}, ${lesson.teacher.company}` : "— a founder in the room"}
                  </p>
                </div>
              );
            })}
            {stats.recentLessons.length === 0 && (
              <p className="text-sm text-water-300">The first lesson is out there — go talk!</p>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs font-bold text-water-300/70">
        Every founder has survived something another founder is currently facing 🌊
      </p>
    </div>
  );
}
