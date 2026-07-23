import { NextRequest, NextResponse } from "next/server";
import { completeConnection, getConnection, respondToConnection } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  ensureBootstrapped();
  const { id } = await params;
  const founderId = req.nextUrl.searchParams.get("founderId") ?? "";
  const connection = getConnection(id);
  if (!connection || (connection.seeker.id !== founderId && connection.matched.id !== founderId)) {
    return NextResponse.json({ error: "Connection not found" }, { status: 404 });
  }
  return NextResponse.json({ connection });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  ensureBootstrapped();
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body?.action || !body?.founderId) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const founderId = String(body.founderId);
  let result;
  if (body.action === "confirm" || body.action === "decline") {
    result = respondToConnection(id, founderId, body.action === "confirm");
  } else if (body.action === "complete") {
    result = completeConnection(id, founderId, {
      whatTheyDid: String(body.whatTheyDid ?? "").slice(0, 600),
      biggestLesson: String(body.biggestLesson ?? "").slice(0, 600),
      doDifferently: String(body.doDifferently ?? "").slice(0, 600),
      attribution: body.attribution === "anonymous" ? "anonymous" : "attributed",
    });
  } else {
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ connection: result.connection });
}
