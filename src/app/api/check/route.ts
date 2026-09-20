import { NextRequest, NextResponse } from "next/server";
import { isHandleAvailable } from "@/lib/cloudflare";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { validateHandle } from "@/lib/validate";

export async function GET(request: NextRequest) {
  if (!rateLimit(`check:${clientIp(request)}`, 30, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Slow down." },
      { status: 429 },
    );
  }

  const input = request.nextUrl.searchParams.get("handle") ?? "";
  const validation = validateHandle(input);
  if (!validation.ok) {
    return NextResponse.json(
      { available: false, error: validation.error },
      { status: 400 },
    );
  }

  try {
    const available = await isHandleAvailable(validation.handle);
    return NextResponse.json({ handle: validation.handle, available });
  } catch (err) {
    console.error("availability check failed", err);
    return NextResponse.json(
      { error: "Could not check availability. Try again later." },
      { status: 502 },
    );
  }
}
