import { NextRequest, NextResponse } from "next/server";
import { getMe } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  ensureBootstrapped();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const me = getMe(id);
  if (!me) return NextResponse.json({ error: "Founder not found" }, { status: 404 });
  return NextResponse.json(me);
}
