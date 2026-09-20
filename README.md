# got.nutted.in

Claim a `*.got.nutted.in` subdomain as your Bluesky handle.

Users pick a free subdomain, sign in with Bluesky via AT Protocol OAuth, and
the app creates the DNS records in Cloudflare:

- `TXT _atproto.<handle>.got.nutted.in` - `did=did:plc:...`

Cloudflare DNS is the source of truth, there is no database.

## Development

```sh
cp .env.example .env   # fill in Cloudflare credentials + cookie secret
pnpm install
pnpm dev
```

Local dev uses the AT Protocol loopback OAuth client (`http://localhost`), so
no hosted client metadata is needed. In production `PUBLIC_URL` must be the
public HTTPS origin; client metadata is served at
`/oauth/client-metadata.json`.

## Deployment

Self-hosted via Docker:

```sh
docker compose up -d --build
```
