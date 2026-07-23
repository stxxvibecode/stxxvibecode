import { NextRequest, NextResponse } from "next/server";
import { toggleBookmark } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  ensureBootstrapped();
  const body = await req.json().catch(() => null);
  if (!body?.founderId || !body?.connectionId) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const bookmarked = toggleBookmark(String(body.founderId), String(body.connectionId));
  return NextResponse.json({ bookmarked });
}
