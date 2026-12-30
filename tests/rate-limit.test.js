import test from "node:test";
import assert from "node:assert/strict";
import {
  checkRateLimit,
  clearMemoryRateLimitStore,
  getClientIp,
  isDistributedRateLimitConfigured,
  rateLimitHeaders,
} from "../lib/rate-limit.js";

test("in-memory rate limiter enforces maxRequests and resets when cleared", async () => {
  clearMemoryRateLimitStore();
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;

  assert.equal(isDistributedRateLimitConfigured(), false);

  const first = await checkRateLimit("test-ip-1", { maxRequests: 2, windowMs: 60_000 });
  assert.equal(first.allowed, true);
  assert.equal(first.remaining, 1);
  assert.equal(first.backend, "memory");

  const second = await checkRateLimit("test-ip-1", { maxRequests: 2, windowMs: 60_000 });
  assert.equal(second.allowed, true);
  assert.equal(second.remaining, 0);

  const third = await checkRateLimit("test-ip-1", { maxRequests: 2, windowMs: 60_000 });
  assert.equal(third.allowed, false);
  assert.equal(third.remaining, 0);

  const headers = rateLimitHeaders(third);
  assert.equal(headers["X-RateLimit-Limit"], "2");
  assert.equal(headers["X-RateLimit-Remaining"], "0");
  assert.ok(Number(headers["Retry-After"]) >= 1);
});

test("distributed rate limiter uses Upstash REST pipeline when configured and falls back on error", async () => {
  clearMemoryRateLimitStore();
  process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
  process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

  try {
    assert.equal(isDistributedRateLimitConfigured(), true);

    const mockFetch = async (url, init) => {
      assert.equal(url, "https://example.upstash.io/pipeline");
      assert.equal(init.method, "POST");
      return {
        ok: true,
        async json() {
          return [{ result: 3 }, { result: 1 }, { result: 45 }];
        },
      };
    };

    const allowed = await checkRateLimit("upstash-ip", {
      maxRequests: 5,
      windowMs: 60_000,
      fetchImpl: mockFetch,
    });
    assert.equal(allowed.backend, "upstash");
    assert.equal(allowed.allowed, true);
    assert.equal(allowed.remaining, 2);

    const failingFetch = async () => {
      throw new Error("network down");
    };
    const fallback = await checkRateLimit("upstash-ip", {
      maxRequests: 5,
      windowMs: 60_000,
      fetchImpl: failingFetch,
    });
    assert.equal(fallback.backend, "memory");
    assert.equal(fallback.allowed, true);
  } finally {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  }
});

test("getClientIp prefers cf-connecting-ip and x-real-ip over x-forwarded-for", () => {
  const cfReq = new Request("http://localhost", {
    headers: { "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" },
  });
  assert.equal(getClientIp(cfReq), "1.2.3.4");

  const realReq = new Request("http://localhost", {
    headers: { "x-real-ip": "5.6.7.8", "x-forwarded-for": "9.9.9.9" },
  });
  assert.equal(getClientIp(realReq), "5.6.7.8");

  const fwdReq = new Request("http://localhost", {
    headers: { "x-forwarded-for": "10.0.0.1, 10.0.0.2" },
  });
  assert.equal(getClientIp(fwdReq), "10.0.0.1");
});
