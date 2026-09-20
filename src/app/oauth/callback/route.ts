import { NextRequest, NextResponse } from "next/server";
import { Agent } from "@atproto/api";
import { claimHandle } from "@/lib/claim";
import { PUBLIC_URL } from "@/lib/config";
import { getOAuthClient } from "@/lib/oauth";
import { getSession } from "@/lib/session";

function redirect(path: string) {
  // Always redirect against PUBLIC_URL: request.url may normalize to a
  // different host (e.g. localhost vs 127.0.0.1), which splits the cookie jar.
  return NextResponse.redirect(new URL(path, PUBLIC_URL));
}

export async function GET(request: NextRequest) {
  let did: string;
  let bskyHandle: string | undefined;

  try {
    const client = getOAuthClient();
    const { session: oauthSession } = await client.callback(
      request.nextUrl.searchParams,
    );
    did = oauthSession.did;

    // Resolve the user's current Bluesky handle for display purposes.
    try {
      const agent = new Agent(oauthSession);
      const profile = await agent.getProfile({ actor: did });
      bskyHandle = profile.data.handle;
    } catch {
      // Non-fatal; we only need the DID.
    }
  } catch (err) {
    console.error("oauth callback failed", err);
    return redirect(
      `/?error=${encodeURIComponent("Bluesky sign-in failed. Please try again.")}`,
    );
  }

  const session = await getSession();
  session.did = did;
  session.bskyHandle = bskyHandle;

  // Complete the claim server-side: no client roundtrip required.
  const pending = session.pendingHandle;
  if (pending) {
    try {
      const result = await claimHandle(did, pending);
      if (result.ok) {
        session.pendingHandle = undefined;
        await session.save();
        return redirect(`/?registered=${encodeURIComponent(result.fqdn)}`);
      }
      await session.save();
      if (!result.ok && result.existing) {
        // Keep pendingHandle so the UI can offer replacing the existing one.
        return redirect(
          `/?error=${encodeURIComponent(result.error)}&existing=${encodeURIComponent(result.existing)}`,
        );
      }
      return redirect(`/?error=${encodeURIComponent(result.error)}`);
    } catch (err) {
      console.error("claim after oauth failed", err);
      await session.save();
      return redirect(
        `/?error=${encodeURIComponent("Registration failed. Try again below.")}`,
      );
    }
  }

  await session.save();
  return redirect("/?authed=1");
}
