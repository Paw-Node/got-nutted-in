import Link from "next/link";
import { BASE_DOMAIN } from "@/lib/config";

export const metadata = {
  title: `Privacy & terms — ${BASE_DOMAIN}`,
  description: `Privacy information and terms of service for ${BASE_DOMAIN}.`,
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <header className="mb-10">
        <Link
          href="/"
          className="font-mono text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          {BASE_DOMAIN}
        </Link>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">
          Privacy &amp; terms
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          What this service collects, where it is stored, and the terms for
          using it.
        </p>
      </header>

      <div className="space-y-10 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Privacy
          </h2>
          <p className="mt-3">
            This service is designed to use as little personal data as
            possible. To register a handle, we receive your public Bluesky
            DID and the handle you choose. Your DID is written to a Cloudflare
            DNS TXT record at <code className="font-mono">_atproto</code> for
            your subdomain so Bluesky can verify it. Cloudflare is therefore
            also the source of truth for these records.
          </p>
          <p className="mt-3">
            The site uses Umami for privacy-focused usage analytics. This may
            include anonymous page views and basic technical information about
            the visit, such as browser, device, and approximate location. We
            do not use this analytics data for advertising or sell it to third
            parties.
          </p>
          <p className="mt-3">
            We also participate in CrowdSec&apos;s data exchange. Information
            shared with CrowdSec is handled as described in their{" "}
            <a
              href="https://docs.crowdsec.net/docs/central_api/intro/#data-exchanged-with-the-central-api"
              className="text-sky-600 underline hover:text-sky-500 dark:text-sky-400"
            >
              Central API documentation
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Terms of service
          </h2>
          <p className="mt-3">
            This service is provided free of charge and as-is. There is no
            guarantee of service uptime, availability, or permanence of any
            DNS record. We may remove or change records at our discretion, for
            any reason or no reason at all.
          </p>
          <p className="mt-3">
            By using the service, you agree that you are responsible for the
            handle you claim and for using it in accordance with Bluesky&apos;s
            rules and applicable law. We may refuse or limit registrations to
            protect the service and its users.
          </p>
        </section>
      </div>

      <footer className="mt-12 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-300">
          Back to registration
        </Link>
      </footer>
    </main>
  );
}