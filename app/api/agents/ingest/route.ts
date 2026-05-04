import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ agent: "ingest", status: "not_implemented" });
}
