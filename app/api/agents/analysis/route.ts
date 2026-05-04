import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ agent: "analysis", status: "not_implemented" });
}
