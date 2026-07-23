"use client";

import { Suspense, use, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { api, getSession, useEventStream } from "@/lib/client";
import type { ConnectionView, MeState, PublicFounder } from "@/lib/store";
import { challengeById } from "@/lib/challenges";

export default function FounderConnectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  return (
    <AppShell active="/connect">
      <Suspense>
        <FounderConnectInner code={code} />
      </Suspense>
    </AppShell>
  );
}

function FounderConnectInner({ code }: { code: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselected = searchParams.get("challenge");

  const [founder, setFounder] = useState<PublicFounder | null>(null);
  const [me, setMe] = useState<MeState | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [selected, setSelected] = useState<string | null>(preselected);
  const [connection, setConnection] = useState<ConnectionView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const myId = getSession()?.id;

  useEffect(() => {
    (async () => {
      const [profileResult, meResult] = await Promise.all([
        api<{ founder: PublicFounder }>(`/api/founders/${encodeURIComponent(code)}`),
        myId ? api<MeState>(`/api/me?id=${encodeURIComponent(myId)}`) : Promise.resolve(null),
      ]);
      if (!profileResult.ok) {
        setNotFound(true);
        return;
      }
      setFounder(profileResult.data.founder);
      if (meResult?.ok) setMe(meResult.data);
    })();
  }, [code, myId]);

  const checkStatus = useCallback(async () => {
    if (!connection || !myId) return;
    const result = await api<{ connection: ConnectionView }>(
      `/api/connections/${connection.id}?founderId=${encodeURIComponent(myId)}`
    );
    if (result.ok) setConnection(result.data.connection);
  }, [connection, myId]);

  // Live update while waiting for the other founder to confirm (poll as fallback)
  useEventStream(
    myId,
    (event) => {
      if (event.type === "connection:confirmed" || event.type === "connection:declined") {
        checkStatus();
      }
    },
    !!connection && connection.status === "pending"
  );

  useEffect(() => {
    if (!connection || connection.status !== "pending") return;
    const timer = setInterval(checkStatus, 4000);
    return () => clearInterval(timer);
  }, [connection, checkStatus]);

  useEffect(() => {
    if (connection?.status === "confirmed") {
      router.push(`/reflect/${connection.id}`);
    }
  }, [connection, router]);

  if (notFound) {
    return (
      <div className="py-16 text-center">
        <div className="text-5xl">🗺️</div>
        <p className="mt-3 font-display text-xl font-bold">No founder with that code</p>
        <button
          onClick={() => router.push("/connect")}
          className="mt-4 rounded-full bg-teal-600 px-6 py-2.5 text-sm font-extrabold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!founder) {
    return (
      <div className="flex h-64 items-center justify-center text-3xl">
        <span className="animate-float">🔭</span>
      </div>
    );
  }

  if (founder.id === myId) {
    return (
      <div className="py-16 text-center">
        <div className="text-5xl">🪞</div>
        <p className="mt-3 font-display text-xl font-bold">That&apos;s… you!</p>
        <p className="mt-1 text-sm text-ink-500">Show this QR to someone else instead.</p>
      </div>
    );
  }

  const myActiveChallenges =
    me?.assignments.filter((a) => a.status === "active").map((a) => a.challengeId) ?? [];
  const matching = myActiveChallenges.filter((id) => founder.navigated.includes(id));
  const nonMatching = myActiveChallenges.filter((id) => !founder.navigated.includes(id));

  const request = async () => {
    if (!myId || !selected) return;
    setBusy(true);
    setError(null);
    const result = await api<{ connection: ConnectionView }>("/api/connections", {
      method: "POST",
      body: JSON.stringify({ seekerId: myId, matchedId: founder.id, challengeId: selected }),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setConnection(result.data.connection);
  };

  // Waiting / declined states
  if (connection) {
    if (connection.status === "declined") {
      return (
        <div className="py-16 text-center">
          <div className="text-5xl">🌫️</div>
          <p className="mt-3 font-display text-xl font-bold">
            {founder.name.split(" ")[0]} didn&apos;t confirm this one
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">
            Maybe the conversation hasn&apos;t happened yet — go have it! A match should follow a
            real exchange, not just a scan.
          </p>
          <button
            onClick={() => setConnection(null)}
            className="mt-5 rounded-full bg-teal-600 px-6 py-2.5 text-sm font-extrabold text-white"
          >
            Back to their profile
          </button>
        </div>
      );
    }
    const c = challengeById(connection.challengeId);
    return (
      <div className="py-16 text-center">
        <div className="animate-float text-6xl">📨</div>
        <p className="mt-4 font-display text-2xl font-black">Waiting for {founder.name.split(" ")[0]}…</p>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500">
          They just got a confirmation prompt on their screen for {c?.emoji}{" "}
          <strong>{c?.title}</strong>. While you wait — keep talking! Ask:
        </p>
        <p className="mx-auto mt-3 max-w-sm rounded-xl bg-teal-100/70 px-4 py-3 text-sm italic text-teal-700">
          “{c?.conversationStarter}”
        </p>
        <div className="mt-6 flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 animate-float rounded-full bg-teal-600"
              style={{ animationDelay: `${i * 0.25}s`, animationDuration: "1.4s" }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-5">
      {/* Founder card */}
      <div className="rounded-3xl border border-sand-200 bg-white p-5 shadow-card">
        <div className="flex items-center gap-4">
          <Avatar emoji={founder.avatarEmoji} color={founder.avatarColor} size="xl" />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-black leading-tight">{founder.name}</h1>
            <p className="text-sm text-ink-700">{founder.company}</p>
            <p className="mt-1 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-bold text-ink-700">
                {founder.industry}
              </span>
              <span className="rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-bold text-ink-700">
                {founder.stage}
              </span>
            </p>
          </div>
        </div>

        {founder.wishIKnew && (
          <blockquote className="mt-4 rounded-xl bg-sand-100 px-4 py-3 text-sm italic leading-snug text-ink-700">
            “{founder.wishIKnew}”
            <span className="mt-1 block text-[11px] font-bold not-italic text-ink-500">
              — what they wish they&apos;d known earlier
            </span>
          </blockquote>
        )}

        {founder.navigated.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-extrabold uppercase tracking-widest text-ink-500">
              Has survived
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {founder.navigated.map((id) => {
                const c = challengeById(id);
                return (
                  <span
                    key={id}
                    className="rounded-full bg-palm-100 px-2.5 py-1 text-[11px] font-bold text-palm-600"
                  >
                    {c?.emoji} {c?.experienceLabel}
                  </span>
                );
              })}
            </div>
          </div>
        )}
        {founder.facing.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-extrabold uppercase tracking-widest text-ink-500">
              Currently facing
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {founder.facing.map((id) => {
                const c = challengeById(id);
                return (
                  <span
                    key={id}
                    className="rounded-full bg-coral-100 px-2.5 py-1 text-[11px] font-bold text-coral-600"
                  >
                    {c?.emoji} {c?.experienceLabel}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Match section */}
      <div className="mt-5">
        <h2 className="font-display text-lg font-black">Which of your challenges do they solve?</h2>
        {matching.length === 0 && nonMatching.length === 0 && (
          <p className="mt-2 text-sm text-ink-500">
            You&apos;ve completed your whole hunt — but you can still swap stories! 🎉
          </p>
        )}
        <div className="mt-3 space-y-2">
          {[...matching, ...nonMatching].map((id) => {
            const c = challengeById(id)!;
            const isMatch = matching.includes(id);
            return (
              <button
                key={id}
                onClick={() => setSelected(selected === id ? null : id)}
                className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${
                  selected === id
                    ? "border-teal-600 bg-teal-100/60"
                    : "border-sand-200 bg-white hover:border-teal-500"
                }`}
              >
                <span className="text-xl">{c.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{c.title}</span>
                  <span className="block text-xs text-ink-500">{c.prompt}</span>
                </span>
                {isMatch && (
                  <span className="shrink-0 rounded-full bg-palm-100 px-2 py-1 text-[10px] font-extrabold text-palm-600">
                    ✓ their experience
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {selected && !founder.navigated.includes(selected) && (
          <p className="mt-2 text-xs font-bold text-coral-600">
            Heads up: they haven&apos;t listed this experience — ask them about it first! They can
            still confirm if they&apos;ve lived it.
          </p>
        )}
        {error && <p className="mt-2 text-sm font-bold text-coral-600">{error}</p>}
        <button
          onClick={request}
          disabled={!selected || busy}
          className="mt-4 w-full rounded-full bg-coral-500 py-3.5 font-extrabold text-white shadow-lifted transition hover:bg-coral-600 disabled:opacity-40"
        >
          {busy ? "Sending…" : `Ask ${founder.name.split(" ")[0]} to confirm our talk 🤝`}
        </button>
        <p className="mt-2 text-center text-xs text-ink-500">
          They&apos;ll confirm on their device that you actually talked.
        </p>
      </div>
    </div>
  );
}
