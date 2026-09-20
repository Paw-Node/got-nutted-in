import { type NextRequest } from "next/server";
import { resolveDidForHandle } from "@/lib/resolve";
import { validateHandle } from "@/lib/validate";

/**
 * Serves the AT Protocol handle-resolution well-known endpoint for
 * `<handle>.got.nutted.in`: https://<handle>.got.nutted.in/.well-known/atproto-did
 *
 * This is an alternative to DNS TXT resolution that Bluesky also supports.
 * Because the wildcard record already routes the hostname to this app, no
 * DNS change or propagation wait is needed for it to work — it's correct
 * the instant a handle is registered.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ handle: string }> },
) {
  const { handle: rawHandle } = await params;
  const validation = validateHandle(rawHandle);
  if (!validation.ok) {
    return new Response("Not found", { status: 404 });
  }

  const did = await resolveDidForHandle(validation.handle);
  if (!did) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(did, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
