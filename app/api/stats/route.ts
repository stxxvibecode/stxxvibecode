import { NextResponse } from "next/server";
import { getStats } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  ensureBootstrapped();
  return NextResponse.json(getStats());
}
