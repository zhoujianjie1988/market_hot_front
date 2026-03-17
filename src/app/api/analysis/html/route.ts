import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/api";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const file = request.nextUrl.searchParams.get("file");

  if (!date || !file) {
    return NextResponse.json({ detail: "date and file are required" }, { status: 400 });
  }

  const response = await fetch(`${getApiBaseUrl()}/static/bertopic/${date}/${file}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json(
      { detail: `Failed to fetch analysis html: ${response.status}` },
      { status: response.status },
    );
  }

  const html = await response.text();
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}
