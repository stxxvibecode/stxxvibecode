"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getSession, saveSession } from "@/lib/client";
import type { PublicFounder } from "@/lib/store";
import { CHALLENGES, FOUNDER_STAGES, INDUSTRIES } from "@/lib/challenges";
import { Avatar, AVATAR_COLOR_IDS, AVATAR_EMOJI_OPTIONS } from "@/components/Avatar";
import { QrBadge } from "@/components/QrBadge";

type Mode = "landing" | "join" | "rejoin" | "done";

export default function LandingPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("landing");
  const [created, setCreated] = useState<PublicFounder | null>(null);

  useEffect(() => {
    if (getSession()) router.replace("/hunt");
  }, [router]);

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4 py-8">
      {mode === "landing" && <Hero onJoin={() => setMode("join")} onRejoin={() => setMode("rejoin")} />}
      {mode === "join" && (
        <JoinWizard
          onDone={(f) => {
            saveSession({ id: f.id, code: f.code, name: f.name });
            setCreated(f);
            setMode("done");
          }}
          onBack={() => setMode("landing")}
        />
      )}
      {mode === "rejoin" && <Rejoin onBack={() => setMode("landing")} />}
      {mode === "done" && created && <Welcome founder={created} />}
    </div>
  );
}

function Hero({ onJoin, onRejoin }: { onJoin: () => void; onRejoin: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="animate-float text-7xl">🏝️</div>
      <h1 className="mt-4 font-display text-4xl font-black leading-tight tracking-tight">
        Founders Island Hunt
      </h1>
      <p className="mt-4 max-w-md text-lg leading-snug text-ink-700">
        Every founder in this room has <strong>survived something</strong> another founder is
        currently facing.
      </p>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
        Get a personal set of founder challenges. Find the people who&apos;ve lived them. Trade
        real lessons, unlock your island, and help build the room&apos;s collective{" "}
        <strong>Founder Survival Guide</strong>.
      </p>
      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <button
          onClick={onJoin}
          className="rounded-full bg-teal-600 px-6 py-3.5 text-base font-extrabold text-white shadow-lifted transition hover:scale-[1.02] hover:bg-teal-700"
        >
          Start your hunt 🧭
        </button>
        <button
          onClick={onRejoin}
          className="rounded-full border-2 border-sand-300 bg-white px-6 py-3 text-sm font-bold text-ink-700 transition hover:bg-sand-100"
        >
          I already have a founder code
        </button>
      </div>
      <div className="mt-10 flex items-center gap-6 text-xs font-bold text-ink-500">
        <a href="/guide" className="hover:text-teal-700">📖 Survival Guide</a>
        <a href="/dashboard" className="hover:text-teal-700">📊 Event Dashboard</a>
      </div>
    </div>
  );
}

function Rejoin({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await api<{ founder: PublicFounder }>(
      `/api/founders/${encodeURIComponent(code.trim())}`
    );
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const f = result.data.founder;
    saveSession({ id: f.id, code: f.code, name: f.name });
    router.push("/hunt");
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <div className="w-full max-w-sm rounded-3xl border border-sand-200 bg-white p-6 shadow-card">
        <h2 className="font-display text-2xl font-bold">Welcome back 👋</h2>
        <p className="mt-1 text-sm text-ink-500">Enter your 5-character founder code.</p>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === "Enter" && code.length >= 5 && submit()}
          maxLength={5}
          placeholder="ABCDE"
          className="mt-4 w-full rounded-xl border-2 border-sand-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.4em] uppercase focus:border-teal-500 focus:outline-none"
        />
        {error && <p className="mt-2 text-sm font-bold text-coral-600">{error}</p>}
        <button
          onClick={submit}
          disabled={busy || code.trim().length < 5}
          className="mt-4 w-full rounded-full bg-teal-600 py-3 font-extrabold text-white transition hover:bg-teal-700 disabled:opacity-40"
        >
          {busy ? "Finding you…" : "Back to my island"}
        </button>
        <button onClick={onBack} className="mt-3 w-full text-sm font-bold text-ink-500 hover:text-ink-700">
          ← Back
        </button>
      </div>
    </div>
  );
}

const STEPS = ["You", "Your journey", "Your experience", "Your quest", "Your flag"] as const;

function JoinWizard({
  onDone,
  onBack,
}: {
  onDone: (f: PublicFounder) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState<string>("");
  const [stage, setStage] = useState<string>("");
  const [navigated, setNavigated] = useState<string[]>([]);
  const [facing, setFacing] = useState<string[]>([]);
  const [wishIKnew, setWishIKnew] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState(AVATAR_EMOJI_OPTIONS[0]);
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLOR_IDS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (list: string[], set: (v: string[]) => void, id: string) =>
    set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const canNext =
    step === 0
      ? name.trim().length > 1 && company.trim().length > 0
      : step === 1
        ? industry && stage
        : true;

  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await api<{ founder: PublicFounder }>("/api/founders", {
      method: "POST",
      body: JSON.stringify({
        name,
        company,
        industry,
        stage,
        navigated,
        facing,
        wishIKnew,
        avatarEmoji,
        avatarColor,
      }),
    });
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onDone(result.data.founder);
  };

  const chip = (selected: boolean) =>
    `rounded-full border-2 px-3 py-2 text-left text-[13px] font-bold leading-tight transition ${
      selected
        ? "border-teal-600 bg-teal-600 text-white shadow-card"
        : "border-sand-300 bg-white text-ink-700 hover:border-teal-500"
    }`;

  return (
    <div className="flex flex-1 flex-col py-4">
      {/* Step indicator */}
      <div className="flex items-center gap-1.5">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={`h-1.5 rounded-full transition ${i <= step ? "bg-teal-600" : "bg-sand-200"}`}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs font-bold uppercase tracking-widest text-ink-500">
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </p>

      <div className="mt-4 flex-1">
        {step === 0 && (
          <div className="animate-rise space-y-4">
            <h2 className="font-display text-3xl font-black leading-tight">
              Who&apos;s joining the expedition?
            </h2>
            <div>
              <label className="text-sm font-bold text-ink-700">Your name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-bold text-ink-700">Company or project</label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Robotics"
                className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="animate-rise space-y-5">
            <h2 className="font-display text-3xl font-black leading-tight">Where are you on the map?</h2>
            <div>
              <p className="text-sm font-bold text-ink-700">Industry</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {INDUSTRIES.map((ind) => (
                  <button key={ind} onClick={() => setIndustry(ind)} className={chip(industry === ind)}>
                    {ind}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-ink-700">Founder stage</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {FOUNDER_STAGES.map((s) => (
                  <button key={s} onClick={() => setStage(s)} className={chip(stage === s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-rise">
            <h2 className="font-display text-3xl font-black leading-tight">
              What have you <span className="text-teal-600">already survived</span>?
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              These make you findable — other founders hunting these challenges will come learn from
              you. Pick all that apply.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CHALLENGES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    toggle(navigated, setNavigated, c.id);
                    if (facing.includes(c.id)) setFacing(facing.filter((x) => x !== c.id));
                  }}
                  className={chip(navigated.includes(c.id))}
                >
                  {c.emoji} {c.experienceLabel}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-rise">
            <h2 className="font-display text-3xl font-black leading-tight">
              What are you <span className="text-coral-500">facing right now</span>?
            </h2>
            <p className="mt-1 text-sm text-ink-500">
              Your hunt will steer you toward founders who&apos;ve been through these.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CHALLENGES.filter((c) => !navigated.includes(c.id)).map((c) => (
                <button
                  key={c.id}
                  onClick={() => toggle(facing, setFacing, c.id)}
                  className={chip(facing.includes(c.id))}
                >
                  {c.emoji} {c.experienceLabel}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-rise space-y-5">
            <h2 className="font-display text-3xl font-black leading-tight">Plant your flag</h2>
            <div>
              <label className="text-sm font-bold text-ink-700">
                One lesson you wish you&apos;d known earlier
              </label>
              <textarea
                value={wishIKnew}
                onChange={(e) => setWishIKnew(e.target.value)}
                maxLength={280}
                rows={3}
                placeholder="e.g. Talk to customers before writing a single line of code."
                className="mt-1 w-full rounded-xl border-2 border-sand-300 px-4 py-3 text-sm focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-ink-700">Pick your expedition badge</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {AVATAR_EMOJI_OPTIONS.map((e) => (
                  <button
                    key={e}
                    onClick={() => setAvatarEmoji(e)}
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-xl transition ${
                      avatarEmoji === e ? "bg-teal-100 ring-2 ring-teal-600" : "bg-sand-100 hover:bg-sand-200"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3">
                {AVATAR_COLOR_IDS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAvatarColor(c)}
                    aria-label={`Color ${c}`}
                    className={avatarColor === c ? "scale-110" : "opacity-70"}
                  >
                    <Avatar emoji={avatarColor === c ? avatarEmoji : ""} color={c} size="sm" />
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-sm font-bold text-coral-600">{error}</p>}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={() => (step === 0 ? onBack() : setStep(step - 1))}
          className="rounded-full border-2 border-sand-300 bg-white px-5 py-3 text-sm font-bold text-ink-700 hover:bg-sand-100"
        >
          ← Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canNext}
            className="flex-1 rounded-full bg-teal-600 py-3 font-extrabold text-white transition hover:bg-teal-700 disabled:opacity-40"
          >
            Continue →
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={busy}
            className="flex-1 rounded-full bg-coral-500 py-3 font-extrabold text-white transition hover:bg-coral-600 disabled:opacity-40"
          >
            {busy ? "Charting your island…" : "Land on the island 🏝️"}
          </button>
        )}
      </div>
    </div>
  );
}

function Welcome({ founder }: { founder: PublicFounder }) {
  const router = useRouter();
  return (
    <div className="flex flex-1 animate-pop flex-col items-center justify-center text-center">
      <Avatar emoji={founder.avatarEmoji} color={founder.avatarColor} size="xl" />
      <h2 className="mt-4 font-display text-3xl font-black">
        Welcome ashore, {founder.name.split(" ")[0]}!
      </h2>
      <p className="mt-2 max-w-sm text-sm text-ink-500">
        This is your founder code. Others scan or type it to connect with you —{" "}
        <strong>save it to get back in if you close the app.</strong>
      </p>
      <div className="mt-6">
        <QrBadge code={founder.code} />
      </div>
      <button
        onClick={() => router.push("/hunt")}
        className="mt-8 w-full max-w-xs rounded-full bg-teal-600 px-6 py-3.5 font-extrabold text-white shadow-lifted transition hover:bg-teal-700"
      >
        Explore your island 🗺️
      </button>
    </div>
  );
}
