import { getIronSession, type IronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { COOKIE_SECRET, PUBLIC_URL } from "./config";

export interface SessionData {
  did?: string;
  bskyHandle?: string;
  /** Desired subdomain stashed across the OAuth round-trip. */
  pendingHandle?: string;
}

const sessionOptions: SessionOptions = {
  cookieName: "gni_session",
  password: COOKIE_SECRET,
  ttl: 60 * 60 * 24 * 7,
  cookieOptions: {
    secure: PUBLIC_URL.startsWith("https://"),
    httpOnly: true,
    sameSite: "lax",
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
