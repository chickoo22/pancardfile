const DEFAULT_WINDOW_MS = 60 * 1000;
const DEFAULT_MAX_REQUESTS = 20;

const memoryStore = new Map();

function checkMemoryRateLimit(key, maxRequests, windowMs, now = Date.now()) {
  const entry = memoryStore.get(key);
  if (!entry || now >= entry.resetAt) {
    const resetAt = now + windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    if (memoryStore.size > 1000) {
      for (const [k, v] of memoryStore) {
        if (now >= v.resetAt) memoryStore.delete(k);
      }
    }
    return {
      allowed: true,
      limit: maxRequests,
      remaining: Math.max(0, maxRequests - 1),
      resetAt,
      backend: "memory",
    };
  }

  entry.count += 1;
  const remaining = Math.max(0, maxRequests - entry.count);
  return {
    allowed: entry.count <= maxRequests,
    limit: maxRequests,
    remaining,
    resetAt: entry.resetAt,
    backend: "memory",
  };
}

async function checkUpstashRateLimit(key, maxRequests, windowMs, url, token, fetchImpl = fetch) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `ratelimit:${key}`;
  const endpoint = `${url.replace(/\/+$/, "")}/pipeline`;

  const res = await fetchImpl(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["EXPIRE", redisKey, windowSec, "NX"],
      ["TTL", redisKey],
    ]),
  });

  if (!res.ok) {
    throw new Error(`Upstash rate limit error: ${res.status}`);
  }

  const data = await res.json();
  const count = Number(data?.[0]?.result ?? 1);
  const ttlSec = Number(data?.[2]?.result ?? windowSec);
  const resetAt = Date.now() + Math.max(1, ttlSec) * 1000;

  return {
    allowed: count <= maxRequests,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - count),
    resetAt,
    backend: "upstash",
  };
}

export function isDistributedRateLimitConfigured() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export function clearMemoryRateLimitStore() {
  memoryStore.clear();
}

/**
 * Check rate limit for a client key. Uses Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured,
 * falling back to an in-memory store for local/single-instance runs.
 */
export async function checkRateLimit(
  key,
  {
    maxRequests = DEFAULT_MAX_REQUESTS,
    windowMs = DEFAULT_WINDOW_MS,
    fetchImpl = fetch,
  } = {}
) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      return await checkUpstashRateLimit(key, maxRequests, windowMs, url, token, fetchImpl);
    } catch (err) {
      console.warn("Upstash rate limit unavailable, falling back to memory:", err.message);
    }
  }

  return checkMemoryRateLimit(key, maxRequests, windowMs);
}

export function getClientIp(request) {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "local";
}

export function rateLimitHeaders(result) {
  const retryAfterSec = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000));
  const headers = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(retryAfterSec);
  }
  return headers;
}
