import { NextResponse } from "next/server";
import { ensureSearchIndex } from "@/lib/azure/search-setup";

export async function POST() {
  await ensureSearchIndex();
  return NextResponse.json({ status: "index_ready" });
}
