import {
  NodeOAuthClient,
  type NodeSavedSession,
  type NodeSavedSessionStore,
  type NodeSavedState,
  type NodeSavedStateStore,
} from "@atproto/oauth-client-node";
import { PUBLIC_URL } from "./config";

// In-memory stores. Fine for a single self-hosted instance; users simply
// re-authenticate after a restart. Persisted on globalThis to survive HMR.
const globals = globalThis as unknown as {
  __gniStateStore?: Map<string, NodeSavedState>;
  __gniSessionStore?: Map<string, NodeSavedSession>;
  __gniOAuthClient?: NodeOAuthClient;
};

const stateMap = (globals.__gniStateStore ??= new Map());
const sessionMap = (globals.__gniSessionStore ??= new Map());

const stateStore: NodeSavedStateStore = {
  async get(key) {
    return stateMap.get(key);
  },
  async set(key, value) {
    stateMap.set(key, value);
  },
  async del(key) {
    stateMap.delete(key);
  },
};

const sessionStore: NodeSavedSessionStore = {
  async get(key) {
    return sessionMap.get(key);
  },
  async set(key, value) {
    sessionMap.set(key, value);
  },
  async del(key) {
    sessionMap.delete(key);
  },
};

const SCOPE = "atproto";

const isLoopback =
  PUBLIC_URL.startsWith("http://localhost") ||
  PUBLIC_URL.startsWith("http://127.0.0.1");

export const redirectUri = `${PUBLIC_URL}/oauth/callback`;

/**
 * For local development the AT Protocol OAuth spec supports a special
 * loopback client whose client_id is `http://localhost` with the redirect_uri
 * and scope encoded as query parameters; no hosted metadata is required.
 */
export const clientId = isLoopback
  ? `http://localhost?${new URLSearchParams({ redirect_uri: redirectUri, scope: SCOPE })}`
  : `${PUBLIC_URL}/oauth/client-metadata.json`;

export const clientMetadata = {
  client_id: clientId,
  client_name: "got.nutted.in",
  client_uri: PUBLIC_URL,
  redirect_uris: [redirectUri] as [string],
  scope: SCOPE,
  grant_types: ["authorization_code", "refresh_token"] as [
    "authorization_code",
    "refresh_token",
  ],
  response_types: ["code"] as ["code"],
  application_type: "web" as const,
  token_endpoint_auth_method: "none" as const,
  dpop_bound_access_tokens: true,
};

export function getOAuthClient(): NodeOAuthClient {
  return (globals.__gniOAuthClient ??= new NodeOAuthClient({
    clientMetadata,
    stateStore,
    sessionStore,
  }));
}
