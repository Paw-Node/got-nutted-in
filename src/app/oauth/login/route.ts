import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_URL } from "@/lib/config";
import { getOAuthClient } from "@/lib/oauth";
import { getSession } from "@/lib/session";
import { validateHandle } from "@/lib/validate";

export async function GET(request: NextRequest) {
  const desired = request.nextUrl.searchParams.get("handle") ?? "";
  const account = request.nextUrl.searchParams.get("account") ?? "";

  const validation = validateHandle(desired);
  if (!validation.ok) {
    return NextResponse.redirect(
      new URL(`/?error=${encodeURIComponent(validation.error)}`, PUBLIC_URL),
    );
  }

  const session = await getSession();
  session.pendingHandle = validation.handle;
  await session.save();

  try {
    const client = getOAuthClient();
    // `account` may be a Bluesky handle, DID, or PDS URL. Default to the
    // bsky.social entrypoint where the user can pick their account.
    const url = await client.authorize(account || "https://bsky.social", {
      state: validation.handle,
    });
    return NextResponse.redirect(url);
  } catch (err) {
    console.error("oauth authorize failed", err);
    return NextResponse.redirect(
      new URL(
        `/?error=${encodeURIComponent("Could not start Bluesky sign-in. Check the account you entered and try again.")}`,
        PUBLIC_URL,
      ),
    );
  }
}
