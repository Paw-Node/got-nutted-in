import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_URL } from "@/lib/config";
import { resolveDidForHandle } from "@/lib/resolve";
import { validateHandle } from "@/lib/validate";

// A DID we've resolved ourselves, restricted to the two schemes atproto
// actually issues (plc, web). Belt-and-suspenders before string-interpolating
// it into a redirect Location — nothing here is user-supplied at this point,
// but it keeps this route safe even if that ever changes.
const SAFE_DID_RE = /^did:(plc|web):[A-Za-z0-9._:%-]+$/;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ handle: string }> },
) {
  const { handle: rawHandle } = await params;
  const validation = validateHandle(rawHandle);

  if (!validation.ok) {
    return NextResponse.redirect(PUBLIC_URL, 302);
  }

  const { handle } = validation;
  const did = await resolveDidForHandle(handle);

  if (did && SAFE_DID_RE.test(did)) {
    return NextResponse.redirect(`https://bsky.app/profile/${did}`, 302);
  }

  const claimUrl = new URL("/", PUBLIC_URL);
  claimUrl.searchParams.set("handle", handle);
  return NextResponse.redirect(claimUrl, 302);
}
