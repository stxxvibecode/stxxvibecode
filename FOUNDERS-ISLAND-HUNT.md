# 🏝️ Founders Island Hunt

A live networking and collaborative learning experience for founder events.

> **Every founder has survived something another founder is currently facing.**

Attendees get a personalized set of founder challenges ("find a founder who pivoted", "find someone who survived a failed launch"…), hunt for the people in the room who have actually lived them, exchange lessons face-to-face, and capture the strongest insight in the app. Every completed conversation unlocks part of their island — and adds a page to the room's collectively-written **Founder Survival Guide**.

## The experience

| Page | What it does |
| --- | --- |
| `/` | Landing + 5-step profile wizard (name, company, industry, stage, challenges survived / currently facing, "wish I'd known", expedition badge). Rejoin with your 5-char founder code. |
| `/hunt` | The illustrated island map. 8 areas (Idea Cove → Burnout Bay) sit under fog until you complete a challenge there. Below: your 6 personalized challenge cards, each with a real conversation starter. |
| `/connect` | Find the founder in front of you: scan their QR (any phone camera opens their profile), type their code, or search their name. |
| `/connect/[code]` | Their founder card — what they've survived, what they're facing, the lesson they wish they'd known. Pick the challenge they solve and ask them to confirm the match **on their device**. |
| `/reflect/[id]` | After they confirm: capture what they did, the biggest lesson you learned, and what they'd do differently — attributed or anonymous. Completing it unlocks the challenge and publishes the lesson. |
| `/guide` | The live Founder Survival Guide, growing in real time across 9 categories (Starting → Founder wellbeing). Bookmark lessons worth keeping. |
| `/guide/final` | The polished, printable collective guide — strongest lessons (most-saved) per category. |
| `/kit` | Your Personal Survival Kit: lessons from your conversations + lessons you bookmarked. Printable to take home. |
| `/dashboard` | Big-screen live event dashboard: founders ashore, connections made, lessons shared, most active island areas, the room's most common challenges, and a feed of freshly unlocked insights. |
| `/admin` | Organizer controls: reset to a clean event, load demo data, open the final guide. |

**How matching works:** seeker requests → the matched founder gets a live confirmation prompt (Server-Sent Events) anywhere in the app → on confirm, the seeker records the lesson → challenge unlocks, island area de-fogs, lesson flows into the shared guide and dashboard. Deliberately collaborative — no leaderboard.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

The app boots **pre-seeded with ~20 fictional founders and a populated guide** so the whole experience is explorable immediately (open two browsers to play both sides of a match). Before a real event, open `/admin` → **Reset for a live event**.

### Production

```bash
npm run build
npm start
```

- **Storage**: SQLite via `better-sqlite3` in `data/hunt.db` — no external services, no accounts. Deploy anywhere a persistent Node process runs (Railway, Fly.io, Render, a VPS). ⚠️ Not suited to serverless platforms like Vercel: SQLite needs a persistent disk and SSE needs a long-lived process.
- **Real-time**: one `/api/stream` SSE endpoint (single-instance in-process pub/sub) with slow polling as fallback.
- **Identity**: no passwords — joining issues a 5-character founder code (also the QR payload) kept in the browser. Losing the browser? Re-enter the code.
- `/admin` is unauthenticated by design (event-room trust model); put it behind a proxy rule if your deployment is public long-term.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · better-sqlite3 · Server-Sent Events · `qrcode`

Domain logic lives in `lib/` (challenge catalog, island areas, store, seeding); UI in `app/` + `components/` (including the hand-drawn SVG island map).
