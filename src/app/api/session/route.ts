import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({
    did: session.did ?? null,
    bskyHandle: session.bskyHandle ?? null,
    pendingHandle: session.pendingHandle ?? null,
  });
}

export async function DELETE() {
  const session = await getSession();
  session.destroy();
  return NextResponse.json({ ok: true });
}
