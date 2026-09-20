import { NextResponse } from "next/server";
import { clientMetadata } from "@/lib/oauth";

export function GET() {
  return NextResponse.json(clientMetadata, {
    headers: { "cache-control": "public, max-age=300" },
  });
}
