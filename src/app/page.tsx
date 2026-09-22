import { BASE_DOMAIN } from "@/lib/config";
import ClaimForm from "./claim-form";

export default async function Home(props: PageProps<"/">) {
  const searchParams = await props.searchParams;
  const error =
    typeof searchParams.error === "string" ? searchParams.error : undefined;
  const registered =
    typeof searchParams.registered === "string"
      ? searchParams.registered
      : undefined;
  const existing =
    typeof searchParams.existing === "string"
      ? searchParams.existing
      : undefined;
  const handle =
    typeof searchParams.handle === "string" ? searchParams.handle : undefined;

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-16">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {BASE_DOMAIN.split(".")[0]}
          <span className="text-sky-500">
            .{BASE_DOMAIN.split(".").slice(1).join(".")}
          </span>
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Claim a <span className="font-mono">*.{BASE_DOMAIN}</span> subdomain
          as your Bluesky handle.
        </p>
      </header>
      <ClaimForm
        initialError={error}
        initialRegistered={registered}
        initialExisting={existing}
        initialHandle={handle}
      />
      <footer className="mt-12 text-center text-xs text-zinc-400 dark:text-zinc-600">
        <p>
          Registration is free. One handle per Bluesky account. We only ever see
          your public DID.
        </p>
        <p className="mt-2">
          <a
            href="/privacy"
            className="underline hover:text-zinc-600 dark:hover:text-zinc-400"
          >
            Privacy &amp; terms
          </a>
          <span className="mx-2">·</span>
          A service by <a href="https://pawnode.co" target="_blank" rel="noreferrer" className="underline hover:text-zinc-600 dark:hover:text-zinc-400">PawNode</a>.
        </p>
      </footer>
    </main>
  );
}
