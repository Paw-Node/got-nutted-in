// Simple in-memory fixed-window rate limiter keyed by IP.
const globals = globalThis as unknown as {
  __gniRateBuckets?: Map<string, { count: number; resetAt: number }>;
};

const buckets = (globals.__gniRateBuckets ??= new Map());

export function rateLimit(
  key: string,
  limit = 30,
  windowMs = 60_000,
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
