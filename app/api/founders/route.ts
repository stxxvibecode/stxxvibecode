import { NextRequest, NextResponse } from "next/server";
import { createFounder, searchFounders } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";
import { CHALLENGES, FOUNDER_STAGES, INDUSTRIES } from "@/lib/challenges";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  ensureBootstrapped();
  const query = req.nextUrl.searchParams.get("query") ?? "";
  if (query.trim().length < 2) return NextResponse.json({ founders: [] });
  return NextResponse.json({ founders: searchFounders(query) });
}

export async function POST(req: NextRequest) {
  ensureBootstrapped();
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const name = String(body.name ?? "").trim().slice(0, 60);
  const company = String(body.company ?? "").trim().slice(0, 80);
  const industry = String(body.industry ?? "").trim().slice(0, 40);
  const stage = String(body.stage ?? "").trim().slice(0, 40);
  const wishIKnew = String(body.wishIKnew ?? "").trim().slice(0, 280);
  const avatarEmoji = String(body.avatarEmoji ?? "🌱").slice(0, 8);
  const avatarColor = String(body.avatarColor ?? "teal").slice(0, 20);

  if (!name || !company) {
    return NextResponse.json({ error: "Name and company are required" }, { status: 400 });
  }
  if (!(FOUNDER_STAGES as readonly string[]).includes(stage)) {
    return NextResponse.json({ error: "Pick a founder stage" }, { status: 400 });
  }
  if (!(INDUSTRIES as readonly string[]).includes(industry)) {
    return NextResponse.json({ error: "Pick an industry" }, { status: 400 });
  }

  const validIds = new Set(CHALLENGES.map((c) => c.id));
  const navigated = (Array.isArray(body.navigated) ? body.navigated : [])
    .map(String)
    .filter((id: string) => validIds.has(id));
  const facing = (Array.isArray(body.facing) ? body.facing : [])
    .map(String)
    .filter((id: string) => validIds.has(id) && !navigated.includes(id));

  const founder = createFounder({
    name,
    company,
    industry,
    stage,
    wishIKnew,
    avatarEmoji,
    avatarColor,
    navigated,
    facing,
  });
  return NextResponse.json({ founder });
}
