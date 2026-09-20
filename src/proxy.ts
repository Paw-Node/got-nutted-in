import { NextResponse, type NextRequest } from "next/server";
import { PUBLIC_URL } from "@/lib/config";
import { extractSubdomain } from "@/lib/subdomain";

const WELL_KNOWN_PATH = "/.well-known/atproto-did";

export function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const subdomain = extractSubdomain(host);

  if (!subdomain) return NextResponse.next();

  if (subdomain === "www") {
    return NextResponse.redirect(PUBLIC_URL, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname =
    request.nextUrl.pathname === WELL_KNOWN_PATH
      ? `/atproto-did/${subdomain}`
      : `/s/${subdomain}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
