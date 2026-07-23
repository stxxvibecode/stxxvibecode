"use client";

import Link from "next/link";
import { useState } from "react";
import { api, usePolledFetch } from "@/lib/client";
import type { StatsState } from "@/lib/store";

export default function AdminPage() {
  const { data: stats, refetch } = usePolledFetch<StatsState>("/api/stats", 15000);
  const [confirming, setConfirming] = useState<"clean" | "demo" | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const reset = async (mode: "clean" | "demo") => {
    setBusy(true);
    const result = await api("/api/admin/reset", {
      method: "POST",
      body: JSON.stringify({ mode }),
    });
    setBusy(false);
    setConfirming(null);
    setMessage(
      result.ok
        ? mode === "clean"
          ? "✅ Event reset — the island is empty and ready for real attendees."
          : "✅ Demo data loaded — explore away."
        : "Something went wrong — try again."
    );
    refetch();
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="font-display text-3xl font-black">Organizer Controls 🎛️</h1>
      <p className="mt-1 text-sm text-ink-500">
        For the event team. Attendees never need this page.
      </p>

      {stats && (
        <div className="mt-5 grid grid-cols-4 gap-3">
          {[
            { label: "Founders", value: stats.founders },
            { label: "Connections", value: stats.connectionsMade },
            { label: "Completed", value: stats.challengesCompleted },
            { label: "Lessons", value: stats.lessonsShared },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-sand-200 bg-white p-3 text-center shadow-card">
              <div className="font-display text-2xl font-black">{s.value}</div>
              <div className="text-[11px] font-bold text-ink-500">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {message && (
        <p className="mt-4 animate-pop rounded-xl bg-palm-100 px-3 py-2 text-sm font-bold text-palm-600">
          {message}
        </p>
      )}

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
          <h2 className="font-bold">🧹 Reset for a live event</h2>
          <p className="mt-1 text-sm text-ink-500">
            Deletes <strong>all</strong> founders, connections, and lessons. Starts a completely
            clean event. Cannot be undone.
          </p>
          {confirming === "clean" ? (
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => reset("clean")}
                disabled={busy}
                className="rounded-full bg-coral-500 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-40"
              >
                Yes, wipe everything
              </button>
              <button
                onClick={() => setConfirming(null)}
                className="rounded-full border-2 border-sand-300 px-4 py-2 text-sm font-bold text-ink-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming("clean")}
              className="mt-3 rounded-full border-2 border-coral-500 px-4 py-2 text-sm font-extrabold text-coral-600 transition hover:bg-coral-100"
            >
              Reset to clean state…
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
          <h2 className="font-bold">🧪 Load demo data</h2>
          <p className="mt-1 text-sm text-ink-500">
            Replaces everything with ~20 fictional founders, completed connections, and a populated
            Survival Guide — perfect for showcasing the experience.
          </p>
          {confirming === "demo" ? (
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => reset("demo")}
                disabled={busy}
                className="rounded-full bg-teal-600 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-40"
              >
                Yes, load the demo
              </button>
              <button
                onClick={() => setConfirming(null)}
                className="rounded-full border-2 border-sand-300 px-4 py-2 text-sm font-bold text-ink-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming("demo")}
              className="mt-3 rounded-full border-2 border-teal-600 px-4 py-2 text-sm font-extrabold text-teal-700 transition hover:bg-teal-100"
            >
              Load demo data…
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
          <h2 className="font-bold">📕 End of event</h2>
          <p className="mt-1 text-sm text-ink-500">
            Compile the strongest lessons into the polished collective guide.
          </p>
          <div className="mt-3 flex gap-2">
            <Link
              href="/guide/final"
              className="rounded-full bg-deep-800 px-4 py-2 text-sm font-extrabold text-white"
            >
              Open the final Survival Guide →
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full border-2 border-sand-300 px-4 py-2 text-sm font-bold text-ink-700"
            >
              Big-screen dashboard
            </Link>
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-ink-500">
        <Link href="/" className="underline">← Back to the app</Link>
      </p>
    </div>
  );
}
