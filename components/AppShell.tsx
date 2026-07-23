"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, getSession, Session, useEventStream } from "@/lib/client";
import type { ConnectionView } from "@/lib/store";
import { challengeById } from "@/lib/challenges";
import { Avatar } from "./Avatar";

const TABS = [
  { href: "/hunt", label: "Hunt", emoji: "🗺️" },
  { href: "/connect", label: "Connect", emoji: "🤝" },
  { href: "/guide", label: "Guide", emoji: "📖" },
  { href: "/kit", label: "My Kit", emoji: "🎒" },
];

export function AppShell({
  active,
  requireSession = true,
  children,
}: {
  active: string;
  requireSession?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [requests, setRequests] = useState<ConnectionView[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s && requireSession) {
      router.replace("/");
      return;
    }
    setSession(s);
    setReady(true);
  }, [router, requireSession]);

  const loadRequests = useCallback(async (founderId: string) => {
    const result = await api<{ pendingRequests: ConnectionView[] }>(
      `/api/me?id=${encodeURIComponent(founderId)}`
    );
    if (result.ok) setRequests(result.data.pendingRequests);
  }, []);

  useEffect(() => {
    if (session) loadRequests(session.id);
  }, [session, loadRequests]);

  useEventStream(
    session?.id,
    (event) => {
      if (event.type === "connection:requested" && session) {
        loadRequests(session.id);
      }
    },
    !!session
  );

  const respond = async (connectionId: string, action: "confirm" | "decline") => {
    if (!session) return;
    setBusy(connectionId);
    await api(`/api/connections/${connectionId}`, {
      method: "POST",
      body: JSON.stringify({ action, founderId: session.id }),
    });
    setRequests((prev) => prev.filter((r) => r.id !== connectionId));
    setBusy(null);
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-4xl">
        <span className="animate-float">🏝️</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/hunt" className="flex items-center gap-2">
            <span className="text-2xl">🏝️</span>
            <span className="font-display text-lg font-bold tracking-tight">
              Founders Island Hunt
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {TABS.map((tab) => (
              <Link
                key={tab.href}
                href={tab.href}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                  active === tab.href
                    ? "bg-teal-600 text-white"
                    : "text-ink-700 hover:bg-sand-100"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
          {session && (
            <Link
              href="/connect"
              className="rounded-full border border-sand-300 bg-white px-3 py-1 text-xs font-bold tracking-widest text-teal-700"
              title="Your founder code — others use it to connect with you"
            >
              #{session.code}
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4">{children}</main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-sand-200 bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-3xl items-stretch justify-around">
          {TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${
                active === tab.href ? "text-teal-600" : "text-ink-500"
              }`}
            >
              <span className="text-xl">{tab.emoji}</span>
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Incoming match confirmations — surfaced anywhere in the app */}
      {requests.length > 0 && (
        <div className="fixed inset-x-0 bottom-20 z-50 mx-auto flex max-w-md flex-col gap-3 px-4 md:bottom-6">
          {requests.map((request) => {
            const challenge = challengeById(request.challengeId);
            return (
              <div
                key={request.id}
                className="animate-pop rounded-2xl border border-sand-200 bg-white p-4 shadow-lifted"
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    emoji={request.seeker.avatarEmoji}
                    color={request.seeker.avatarColor}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug">
                      <strong>{request.seeker.name}</strong>{" "}
                      <span className="text-ink-700">
                        ({request.seeker.company}) says you two just talked about
                      </span>{" "}
                      <strong>
                        {challenge?.emoji} {challenge?.experienceLabel.toLowerCase()}
                      </strong>
                      . Confirm the match?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => respond(request.id, "confirm")}
                        disabled={busy === request.id}
                        className="flex-1 rounded-full bg-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-50"
                      >
                        Yes, we talked ✓
                      </button>
                      <button
                        onClick={() => respond(request.id, "decline")}
                        disabled={busy === request.id}
                        className="rounded-full border border-sand-300 px-4 py-2 text-sm font-bold text-ink-700 transition hover:bg-sand-100 disabled:opacity-50"
                      >
                        Not yet
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
