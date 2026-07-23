import { NextRequest, NextResponse } from "next/server";
import { getFounderByCode, toPublicFounder } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  ensureBootstrapped();
  const { code } = await params;
  const founder = getFounderByCode(code);
  if (!founder) {
    return NextResponse.json({ error: "No founder with that code" }, { status: 404 });
  }
  return NextResponse.json({ founder: toPublicFounder(founder) });
}
