import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ agent: "pedagogy", status: "not_implemented" });
}
