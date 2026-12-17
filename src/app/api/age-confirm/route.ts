import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { config } from "@/config/config";

export async function POST(request: Request) {
  const requestHeaders = await headers();
  if (requestHeaders.get("origin") !== config.app.url) {
    return NextResponse.json({ accepted: false }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("confirmed" in body) || body.confirmed !== true) {
    return NextResponse.json({ accepted: false }, { status: 400 });
  }
  const store = await cookies();
  store.set("asianature_adult", "1", {
    httpOnly: true,
    secure: config.app.isProduction,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return NextResponse.json({ accepted: true });
}
