"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const BASE_DOMAIN = "got.nutted.in";

type SessionInfo = {
  did: string | null;
  bskyHandle: string | null;
  pendingHandle: string | null;
};

type Availability =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available"; handle: string }
  | { state: "taken"; handle: string }
  | { state: "invalid"; message: string }
  | { state: "error"; message: string };

export default function ClaimForm({
  initialError,
  initialRegistered,
  initialExisting,
}: {
  initialError?: string;
  initialRegistered?: string;
  initialExisting?: string;
}) {
  const [input, setInput] = useState("");
  const [availability, setAvailability] = useState<Availability>({
    state: "idle",
  });
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [account, setAccount] = useState("");
  const [registering, setRegistering] = useState(false);
  const [registered, setRegistered] = useState<string | null>(
    initialRegistered ?? null,
  );
  const [existing, setExisting] = useState<string | null>(
    initialExisting ?? null,
  );
  const [error, setError] = useState<string | null>(initialError ?? null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const check = useCallback((value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const handle = value.trim().toLowerCase();
    if (!handle) {
      setAvailability({ state: "idle" });
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setAvailability({ state: "checking" });
      try {
        const res = await fetch(
          `/api/check?handle=${encodeURIComponent(handle)}`,
        );
        const data = await res.json();
        if (res.status === 400) {
          setAvailability({ state: "invalid", message: data.error });
        } else if (!res.ok) {
          setAvailability({ state: "error", message: data.error ?? "Check failed." });
        } else if (data.available) {
          setAvailability({ state: "available", handle: data.handle });
        } else {
          setAvailability({ state: "taken", handle: data.handle });
        }
      } catch {
        setAvailability({ state: "error", message: "Check failed." });
      }
    }, 400);
  }, []);

  const registerHandle = useCallback(
    async (handle: string, replace = false) => {
      setRegistering(true);
      setError(null);
      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ handle, replace }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Registration failed.");
          setExisting(data.existing ?? null);
        } else {
          setRegistered(data.handle);
          setExisting(null);
        }
      } catch {
        setError("Registration failed.");
      } finally {
        setRegistering(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((data: SessionInfo) => {
        setSession(data);
        if (data.pendingHandle) {
          setInput(data.pendingHandle);
          // Claims normally complete server-side in the OAuth callback; if
          // we land here with a pending handle, surface its availability so
          // the user can retry.
          check(data.pendingHandle);
        }
      })
      .catch(() =>
        setSession({ did: null, bskyHandle: null, pendingHandle: null }),
      );
  }, [check]);

  const onInput = (value: string) => {
    setInput(value);
    setError(null);
    check(value);
  };

  const register = () => {
    if (availability.state !== "available") return;
    registerHandle(availability.handle);
  };

  const signOut = async () => {
    await fetch("/api/session", { method: "DELETE" });
    setSession({ did: null, bskyHandle: null, pendingHandle: null });
  };

  if (registered) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-300 bg-emerald-50 p-6 dark:border-emerald-800 dark:bg-emerald-950">
        <h2 className="text-xl font-semibold text-emerald-800 dark:text-emerald-200">
          {registered} is yours!
        </h2>
        <p className="text-sm text-emerald-900 dark:text-emerald-100">
          To use it as your Bluesky handle:
        </p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-emerald-900 dark:text-emerald-100">
          <li>Open Bluesky Settings → Account → Handle</li>
          <li>Choose &ldquo;I have my own domain&rdquo;</li>
          <li>
            Enter <code className="font-mono font-semibold">{registered}</code>{" "}
            and pick &ldquo;DNS Panel&rdquo;
          </li>
          <li>
            Tap &ldquo;Verify DNS Record&rdquo;. Please note the record is already in
            place (it may take a little while to propagate)
          </li>
        </ol>
      </div>
    );
  }

  const canRegister = availability.state === "available" && !!session?.did;

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="handle" className="mb-2 block text-sm font-medium">
          Pick your handle
        </label>
        <div className="flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white focus-within:ring-2 focus-within:ring-sky-500 dark:border-zinc-700 dark:bg-zinc-900">
          <input
            id="handle"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="david"
            value={input}
            onChange={(e) => onInput(e.target.value)}
            className="w-full bg-transparent px-3 py-2.5 font-mono text-sm outline-none"
          />
          <span className="whitespace-nowrap border-l border-zinc-200 bg-zinc-50 px-3 py-2.5 font-mono text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            .{BASE_DOMAIN}
          </span>
        </div>
        <p className="mt-2 min-h-5 text-sm">
          {availability.state === "checking" && (
            <span className="text-zinc-500">Checking…</span>
          )}
          {availability.state === "available" && (
            <span className="text-emerald-600 dark:text-emerald-400">
              {availability.handle}.{BASE_DOMAIN} is available
            </span>
          )}
          {availability.state === "taken" && (
            <span className="text-rose-600 dark:text-rose-400">
              {availability.handle}.{BASE_DOMAIN} is taken
            </span>
          )}
          {availability.state === "invalid" && (
            <span className="text-amber-600 dark:text-amber-400">
              {availability.message}
            </span>
          )}
          {availability.state === "error" && (
            <span className="text-rose-600 dark:text-rose-400">
              {availability.message}
            </span>
          )}
        </p>
      </div>

      {error && (
        <div className="space-y-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300">
          <p>{error}</p>
          {existing && session?.did && input.trim() && (
            <button
              onClick={() => registerHandle(input.trim(), true)}
              disabled={registering}
              className="w-full rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {registering
                ? "Replacing…"
                : `Unregister ${existing} and claim ${input.trim().toLowerCase()}.${BASE_DOMAIN}`}
            </button>
          )}
        </div>
      )}

      {session?.did ? (
        <div className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as{" "}
            <span className="font-mono">
              {session.bskyHandle ?? session.did}
            </span>{" "}
            ·{" "}
            <button
              onClick={signOut}
              className="underline hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              sign out
            </button>
          </p>
          <button
            onClick={register}
            disabled={!canRegister || registering}
            className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {registering
              ? "Registering…"
              : availability.state === "available"
                ? `Register ${availability.handle}.${BASE_DOMAIN}`
                : "Pick an available handle"}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label
              htmlFor="account"
              className="mb-2 block text-sm font-medium"
            >
              Your current Bluesky handle{" "}
              <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <input
              id="account"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="you.bsky.social"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 font-mono text-sm outline-none focus:ring-2 focus:ring-sky-500 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <a
            href={
              availability.state === "available"
                ? `/oauth/login?handle=${encodeURIComponent(availability.handle)}${account ? `&account=${encodeURIComponent(account.trim())}` : ""}`
                : undefined
            }
            aria-disabled={availability.state !== "available"}
            className={`block w-full rounded-lg px-4 py-2.5 text-center text-sm font-semibold text-white transition ${
              availability.state === "available"
                ? "bg-sky-600 hover:bg-sky-500"
                : "pointer-events-none cursor-not-allowed bg-sky-600 opacity-40"
            }`}
          >
            Sign in with Bluesky to claim
          </a>
        </div>
      )}
    </div>
  );
}
