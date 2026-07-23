"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { api, getSession } from "@/lib/client";
import type { ConnectionView } from "@/lib/store";
import { challengeById } from "@/lib/challenges";

export default function ReflectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <AppShell active="/hunt">
      <ReflectInner connectionId={id} />
    </AppShell>
  );
}

function ReflectInner({ connectionId }: { connectionId: string }) {
  const router = useRouter();
  const [connection, setConnection] = useState<ConnectionView | null>(null);
  const [failed, setFailed] = useState(false);
  const [whatTheyDid, setWhatTheyDid] = useState("");
  const [biggestLesson, setBiggestLesson] = useState("");
  const [doDifferently, setDoDifferently] = useState("");
  const [attribution, setAttribution] = useState<"attributed" | "anonymous">("attributed");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const myId = getSession()?.id;

  useEffect(() => {
    if (!myId) return;
    (async () => {
      const result = await api<{ connection: ConnectionView }>(
        `/api/connections/${connectionId}?founderId=${encodeURIComponent(myId)}`
      );
      if (!result.ok) {
        setFailed(true);
        return;
      }
      setConnection(result.data.connection);
    })();
  }, [connectionId, myId]);

  if (failed) {
    return (
      <div className="py-16 text-center">
        <div className="text-5xl">🌫️</div>
        <p className="mt-3 font-display text-xl font-bold">Couldn&apos;t find that connection</p>
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="flex h-64 items-center justify-center text-3xl">
        <span className="animate-float">✍️</span>
      </div>
    );
  }

  const challenge = challengeById(connection.challengeId);
  const teacher = connection.matched;
  const alreadyDone = connection.status === "completed";

  const submit = async () => {
    if (!myId) return;
    setBusy(true);
    setError(null);
    const result = await api<{ connection: ConnectionView }>(
      `/api/connections/${connectionId}`,
      {
        method: "POST",
        body: JSON.stringify({
          action: "complete",
          founderId: myId,
          whatTheyDid,
          biggestLesson,
          doDifferently,
          attribution,
        }),
      }
    );
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/hunt");
  };

  if (alreadyDone) {
    return (
      <div className="py-16 text-center">
        <div className="text-5xl">✅</div>
        <p className="mt-3 font-display text-xl font-bold">Lesson already captured!</p>
        <button
          onClick={() => router.push("/hunt")}
          className="mt-4 rounded-full bg-teal-600 px-6 py-2.5 text-sm font-extrabold text-white"
        >
          Back to the island
        </button>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="rounded-2xl bg-sunshine-100 px-4 py-3">
        <p className="text-sm font-bold text-ink-900">
          🎉 Match confirmed! Now capture the treasure before it fades.
        </p>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <Avatar emoji={teacher.avatarEmoji} color={teacher.avatarColor} size="lg" />
        <div>
          <h1 className="font-display text-xl font-black leading-tight">
            What did {teacher.name.split(" ")[0]} teach you?
          </h1>
          <p className="text-sm text-ink-500">
            {challenge?.emoji} {challenge?.title} · {challenge?.experienceLabel}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="text-sm font-bold text-ink-700">What did they actually do?</label>
          <textarea
            value={whatTheyDid}
            onChange={(e) => setWhatTheyDid(e.target.value)}
            rows={3}
            maxLength={600}
            placeholder="The concrete thing they did to get through it…"
            className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-ink-700">
            The biggest lesson you learned from them <span className="text-coral-500">*</span>
          </label>
          <textarea
            value={biggestLesson}
            onChange={(e) => setBiggestLesson(e.target.value)}
            rows={3}
            maxLength={600}
            placeholder="The one insight you want to remember — this goes into the Survival Guide."
            className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-ink-700">
            What would they do differently today?
          </label>
          <textarea
            value={doDifferently}
            onChange={(e) => setDoDifferently(e.target.value)}
            rows={2}
            maxLength={600}
            placeholder="Hindsight is a gift — write theirs down."
            className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 text-sm focus:border-teal-500 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-sand-200 bg-white p-3">
          <p className="text-sm font-bold text-ink-700">In the shared Survival Guide, credit:</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => setAttribution("attributed")}
              className={`flex-1 rounded-full border-2 px-3 py-2 text-xs font-bold transition ${
                attribution === "attributed"
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-sand-300 text-ink-700"
              }`}
            >
              {teacher.name} ({teacher.company})
            </button>
            <button
              onClick={() => setAttribution("anonymous")}
              className={`flex-1 rounded-full border-2 px-3 py-2 text-xs font-bold transition ${
                attribution === "anonymous"
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-sand-300 text-ink-700"
              }`}
            >
              🎭 A founder in the room
            </button>
          </div>
        </div>

        {error && <p className="text-sm font-bold text-coral-600">{error}</p>}
        <button
          onClick={submit}
          disabled={busy || !biggestLesson.trim()}
          className="w-full rounded-full bg-coral-500 py-3.5 font-extrabold text-white shadow-lifted transition hover:bg-coral-600 disabled:opacity-40"
        >
          {busy ? "Adding to the guide…" : "Unlock the challenge & share the lesson 📜"}
        </button>
      </div>
    </div>
  );
}
