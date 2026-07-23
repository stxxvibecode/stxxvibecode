"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";
import { QrBadge } from "@/components/QrBadge";
import { api, getSession } from "@/lib/client";
import type { PublicFounder } from "@/lib/store";
import { challengeById } from "@/lib/challenges";

export default function ConnectPage() {
  return (
    <AppShell active="/connect">
      <Suspense>
        <ConnectInner />
      </Suspense>
    </AppShell>
  );
}

function ConnectInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const challengeId = searchParams.get("challenge");
  const challenge = challengeId ? challengeById(challengeId) : null;

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicFounder[]>([]);
  const [myCode, setMyCode] = useState<string | null>(null);
  const [showMyQr, setShowMyQr] = useState(false);

  useEffect(() => {
    setMyCode(getSession()?.code ?? null);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const result = await api<{ founders: PublicFounder[] }>(
        `/api/founders?query=${encodeURIComponent(query)}`
      );
      if (result.ok) setResults(result.data.founders);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const go = (founderCode: string) => {
    router.push(
      `/connect/${founderCode}${challengeId ? `?challenge=${challengeId}` : ""}`
    );
  };

  const lookupCode = async () => {
    setCodeError(null);
    const result = await api<{ founder: PublicFounder }>(
      `/api/founders/${encodeURIComponent(code.trim())}`
    );
    if (!result.ok) {
      setCodeError(result.error);
      return;
    }
    go(result.data.founder.code);
  };

  return (
    <div className="py-5">
      <h1 className="font-display text-2xl font-black">Connect with a founder</h1>
      {challenge ? (
        <p className="mt-1 rounded-xl bg-teal-100/70 px-3 py-2 text-sm text-teal-700">
          {challenge.emoji} You&apos;re hunting: <strong>{challenge.prompt.toLowerCase()}</strong>
        </p>
      ) : (
        <p className="mt-1 text-sm text-ink-500">
          Found the right person? Scan their QR with your camera, type their code, or search their
          name.
        </p>
      )}

      {/* Code entry */}
      <div className="mt-5 rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
        <p className="text-sm font-bold text-ink-700">Their founder code</p>
        <div className="mt-2 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && code.trim().length >= 5 && lookupCode()}
            maxLength={5}
            placeholder="ABCDE"
            className="w-40 rounded-xl border-2 border-sand-300 px-3 py-2.5 text-center text-lg font-bold tracking-[0.3em] uppercase focus:border-teal-500 focus:outline-none"
          />
          <button
            onClick={lookupCode}
            disabled={code.trim().length < 5}
            className="rounded-full bg-teal-600 px-5 text-sm font-extrabold text-white transition hover:bg-teal-700 disabled:opacity-40"
          >
            Find →
          </button>
        </div>
        {codeError && <p className="mt-2 text-sm font-bold text-coral-600">{codeError}</p>}
      </div>

      {/* Name search */}
      <div className="mt-4 rounded-2xl border border-sand-200 bg-white p-4 shadow-card">
        <p className="text-sm font-bold text-ink-700">Or search by name / company</p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Start typing…"
          className="mt-2 w-full rounded-xl border-2 border-sand-300 px-4 py-2.5 focus:border-teal-500 focus:outline-none"
        />
        <div className="mt-3 space-y-2">
          {results.map((f) => {
            const matches = challengeId && f.navigated.includes(challengeId);
            return (
              <button
                key={f.id}
                onClick={() => go(f.code)}
                className="flex w-full items-center gap-3 rounded-xl border border-sand-200 px-3 py-2.5 text-left transition hover:border-teal-500 hover:bg-teal-100/40"
              >
                <Avatar emoji={f.avatarEmoji} color={f.avatarColor} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{f.name}</span>
                  <span className="block truncate text-xs text-ink-500">{f.company}</span>
                </span>
                {matches && (
                  <span className="rounded-full bg-palm-100 px-2 py-1 text-[10px] font-extrabold text-palm-600">
                    ✓ has this experience
                  </span>
                )}
              </button>
            );
          })}
          {query.trim().length >= 2 && results.length === 0 && (
            <p className="text-sm text-ink-500">No founders found — check the spelling?</p>
          )}
        </div>
      </div>

      {/* My QR */}
      {myCode && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setShowMyQr(!showMyQr)}
            className="text-sm font-bold text-teal-700 underline"
          >
            {showMyQr ? "Hide my QR code" : "They want to scan me instead →"}
          </button>
          {showMyQr && (
            <div className="mt-4 flex animate-pop justify-center">
              <QrBadge code={myCode} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
