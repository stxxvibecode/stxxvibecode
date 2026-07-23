import { NextRequest, NextResponse } from "next/server";
import { listLessons, listBookmarkedConnectionIds } from "@/lib/store";
import { ensureBootstrapped } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  ensureBootstrapped();
  const founderId = req.nextUrl.searchParams.get("founderId");
  return NextResponse.json({
    lessons: listLessons(),
    bookmarkedConnectionIds: founderId ? listBookmarkedConnectionIds(founderId) : [],
  });
}
