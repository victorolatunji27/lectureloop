import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ agent: "search", status: "not_implemented" });
}
