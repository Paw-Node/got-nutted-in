import { NextRequest, NextResponse } from "next/server";
import { claimHandle } from "@/lib/claim";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";
import { didResolves, verifyBlueskySession } from "@/lib/verify";

export async function POST(request: NextRequest) {
  if (!rateLimit(`register:${clientIp(request)}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Too many requests. Slow down." },
      { status: 429 },
    );
  }

  const session = await getSession();
  if (!session.did) {
    return NextResponse.json(
      { error: "Sign in with Bluesky first." },
      { status: 401 },
    );
  }

  let body: { handle?: string; replace?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Require a live Bluesky OAuth session — a cookie alone is not proof.
  // This forces a response from the user's PDS before any DNS is written.
  if (!(await verifyBlueskySession(session.did))) {
    session.destroy();
    return NextResponse.json(
      { error: "Your Bluesky session has expired. Sign in again." },
      { status: 401 },
    );
  }

  if (!(await didResolves(session.did))) {
    return NextResponse.json(
      { error: "Your DID could not be resolved. Try again later." },
      { status: 403 },
    );
  }

  try {
    const result = await claimHandle(
      session.did,
      body.handle ?? session.pendingHandle ?? "",
      { replace: body.replace === true },
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, existing: result.existing },
        { status: result.status },
      );
    }

    session.pendingHandle = undefined;
    await session.save();

    return NextResponse.json({
      ok: true,
      handle: result.fqdn,
      replaced: result.replaced,
      did: session.did,
    });
  } catch (err) {
    console.error("registration failed", err);
    return NextResponse.json(
      { error: "Registration failed. Try again later." },
      { status: 502 },
    );
  }
}
