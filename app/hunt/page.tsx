"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { IslandMap, AreaState } from "@/components/IslandMap";
import { ProgressRing } from "@/components/ProgressRing";
import { QrBadge } from "@/components/QrBadge";
import { Avatar } from "@/components/Avatar";
import { getSession, useEventStream, usePolledFetch } from "@/lib/client";
import type { MeState } from "@/lib/store";
import { challengeById } from "@/lib/challenges";
import { areaById } from "@/lib/islands";

export default function HuntPage() {
  return (
    <AppShell active="/hunt">
      <HuntInner />
    </AppShell>
  );
}

function HuntInner() {
  const [founderId, setFounderId] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [celebration, setCelebration] = useState<string | null>(null);
  const prevUnlocked = useRef<string[] | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [areaFilter, setAreaFilter] = useState<string | null>(null);

  useEffect(() => {
    setFounderId(getSession()?.id ?? null);
  }, []);

  const { data: me, refetch } = usePolledFetch<MeState>(
    founderId ? `/api/me?id=${encodeURIComponent(founderId)}` : null,
    12000
  );

  useEventStream(founderId, (event) => {
    if (event.type.startsWith("connection:") || event.type === "lesson:added") refetch();
  });

  // Celebrate newly unlocked areas
  useEffect(() => {
    if (!me) return;
    if (prevUnlocked.current) {
      const fresh = me.unlockedAreaIds.filter((id) => !prevUnlocked.current!.includes(id));
      if (fresh.length > 0) {
        setCelebration(fresh[0]);
        setTimeout(() => setCelebration(null), 3800);
      }
    }
    prevUnlocked.current = me.unlockedAreaIds;
  }, [me]);

  if (!me) {
    return (
      <div className="flex h-64 items-center justify-center text-3xl">
        <span className="animate-float">🧭</span>
      </div>
    );
  }

  const completed = me.assignments.filter((a) => a.status === "completed").length;
  const assignedAreaIds = new Set(
    me.assignments.map((a) => challengeById(a.challengeId)!.islandId)
  );
  const areaStates: Record<string, AreaState> = {};
  for (const id of assignedAreaIds) areaStates[id] = "locked";
  for (const id of me.unlockedAreaIds) areaStates[id] = "unlocked";

  const visibleAssignments = areaFilter
    ? me.assignments.filter((a) => challengeById(a.challengeId)!.islandId === areaFilter)
    : me.assignments;

  return (
    <div className="py-5">
      {/* Greeting + progress */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar emoji={me.founder.avatarEmoji} color={me.founder.avatarColor} size="lg" />
          <div>
            <h1 className="font-display text-2xl font-black leading-tight">
              Ahoy, {me.founder.name.split(" ")[0]}!
            </h1>
            <p className="text-sm text-ink-500">
              {completed === 0
                ? "Your island is covered in fog. Go meet someone."
                : completed === me.assignments.length
                  ? "Island fully explored — legendary. 🏆"
                  : `${me.assignments.length - completed} challenge${me.assignments.length - completed === 1 ? "" : "s"} left in the fog.`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ProgressRing completed={completed} total={me.assignments.length} />
          <button
            onClick={() => setShowQr(true)}
            className="hidden rounded-full border-2 border-teal-600 bg-white px-4 py-2 text-sm font-extrabold text-teal-700 transition hover:bg-teal-100 sm:block"
          >
            My QR
          </button>
        </div>
      </div>

      {me.taughtCount > 0 && (
        <p className="mt-3 rounded-xl bg-palm-100 px-3 py-2 text-xs font-bold text-palm-600">
          🌟 You&apos;ve helped {me.taughtCount} founder{me.taughtCount === 1 ? "" : "s"} solve a
          challenge. The guide grows because of you.
        </p>
      )}

      {/* Reflection nudges — confirmed matches waiting for the lesson */}
      {me.awaitingReflection.map((conn) => {
        const c = challengeById(conn.challengeId);
        return (
          <Link
            key={conn.id}
            href={`/reflect/${conn.id}`}
            className="mt-3 block animate-pop rounded-2xl border-2 border-sunshine-500 bg-sunshine-100 p-4 shadow-card transition hover:scale-[1.01]"
          >
            <p className="text-sm font-bold text-ink-900">
              ✍️ {conn.matched.name} confirmed your match on {c?.emoji}{" "}
              <em>{c?.title}</em> — capture the lesson while it&apos;s fresh!
            </p>
          </Link>
        );
      })}

      {/* The island */}
      <div className="relative mt-4 overflow-hidden rounded-3xl shadow-card">
        <IslandMap
          areaStates={areaStates}
          onAreaClick={(id) => {
            setAreaFilter((prev) => (prev === id ? null : id));
            listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
        {celebration && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-deep-900/30">
            <div className="animate-pop rounded-3xl bg-white px-8 py-6 text-center shadow-lifted">
              <div className="text-5xl">🎉</div>
              <p className="mt-2 font-display text-xl font-black">
                {areaById(celebration)?.name} unlocked!
              </p>
              <p className="text-sm text-ink-500">{areaById(celebration)?.tagline}</p>
            </div>
          </div>
        )}
      </div>
      <p className="mt-2 text-center text-xs text-ink-500">
        Tap an area to see its challenge · 🔒 fog lifts when you complete a challenge there
      </p>

      {/* Challenges */}
      <div ref={listRef} className="mt-6 scroll-mt-20">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-black">
            Your challenges
            {areaFilter && (
              <span className="ml-2 text-sm font-bold text-teal-700">
                in {areaById(areaFilter)?.name}
              </span>
            )}
          </h2>
          {areaFilter && (
            <button
              onClick={() => setAreaFilter(null)}
              className="text-xs font-bold text-ink-500 underline"
            >
              Show all
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-500">
          Don&apos;t just check boxes — each one is an invitation to a real conversation.
        </p>

        <div className="mt-4 space-y-3">
          {visibleAssignments.map(({ challengeId, status }) => {
            const c = challengeById(challengeId)!;
            const area = areaById(c.islandId)!;
            const lesson = me.collectedLessons.find((l) => l.challengeId === challengeId);
            const done = status === "completed";
            return (
              <div
                key={challengeId}
                className={`rounded-2xl border p-4 shadow-card transition ${
                  done ? "border-palm-500/40 bg-palm-100/50" : "border-sand-200 bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                      done ? "bg-palm-100" : "bg-sand-100"
                    }`}
                  >
                    {done ? "✅" : c.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold">{c.title}</h3>
                      <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[10px] font-bold text-ink-500">
                        {area.emoji} {area.name}
                      </span>
                    </div>
                    <p className={`mt-0.5 text-sm ${done ? "text-ink-500 line-through" : "text-ink-700"}`}>
                      {c.prompt}
                    </p>
                    {!done && (
                      <p className="mt-2 rounded-lg bg-teal-100/60 px-3 py-2 text-xs italic text-teal-700">
                        💬 Try asking: “{c.conversationStarter}”
                      </p>
                    )}
                    {done && lesson && (
                      <p className="mt-2 text-xs text-ink-700">
                        📜 <em>“{lesson.biggestLesson}”</em>
                        {lesson.teacher && (
                          <span className="text-ink-500"> — {lesson.teacher.name}</span>
                        )}
                      </p>
                    )}
                    {!done && (
                      <Link
                        href={`/connect?challenge=${challengeId}`}
                        className="mt-3 inline-block rounded-full bg-teal-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-teal-700"
                      >
                        I found someone →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile QR button */}
      <button
        onClick={() => setShowQr(true)}
        className="fixed bottom-24 right-4 z-30 rounded-full bg-deep-800 px-4 py-3 text-sm font-extrabold text-white shadow-lifted sm:hidden"
      >
        My QR
      </button>

      {showQr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-900/50 p-6"
          onClick={() => setShowQr(false)}
        >
          <div
            className="animate-pop rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-4 text-center font-display text-lg font-bold">
              Let them scan you 📸
            </p>
            <QrBadge code={me.founder.code} />
            <button
              onClick={() => setShowQr(false)}
              className="mt-5 w-full rounded-full border-2 border-sand-300 py-2.5 text-sm font-bold text-ink-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
