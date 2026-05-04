import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const videoId = req.nextUrl.searchParams.get("videoId");
  if (!videoId) {
    return NextResponse.json(
      { error: "videoId query parameter is required" },
      { status: 400 },
    );
  }
  return NextResponse.json({
    videoId,
    status: "not_implemented",
  });
}
