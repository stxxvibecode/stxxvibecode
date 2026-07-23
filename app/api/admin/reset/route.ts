import { NextRequest, NextResponse } from "next/server";
import { resetClean, seedDemo } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const mode = body?.mode;
  if (mode === "clean") {
    resetClean();
  } else if (mode === "demo") {
    seedDemo();
  } else {
    return NextResponse.json({ error: "mode must be 'clean' or 'demo'" }, { status: 400 });
  }
  return NextResponse.json({ ok: true, mode });
}
