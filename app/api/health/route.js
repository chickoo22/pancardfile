import { isDistributedRateLimitConfigured } from "../../../lib/rate-limit.js";

export async function GET() {
  return Response.json({
    ok: true,
    status: "healthy",
    rateLimiter: isDistributedRateLimitConfigured() ? "upstash" : "memory",
  });
}
