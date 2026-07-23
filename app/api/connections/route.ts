import { NextRequest, NextResponse } from "next/server";
import { requestConnection } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  ensureBootstrapped();
  const body = await req.json().catch(() => null);
  if (!body?.seekerId || !body?.matchedId || !body?.challengeId) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const result = requestConnection(
    String(body.seekerId),
    String(body.matchedId),
    String(body.challengeId)
  );
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ connection: result.connection });
}
