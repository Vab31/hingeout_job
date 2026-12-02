import type { NextRequest } from "next/server";

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

export function sanitizeField(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function createRateLimiter(windowMs: number, maxRequests: number) {
  const ipBuckets = new Map<string, number[]>();

  return function isRateLimited(
    ip: string,
    now: number
  ): { limited: boolean; retryAfterSec: number } {
    const windowStart = now - windowMs;
    const recentTimestamps = (ipBuckets.get(ip) ?? []).filter(
      (timestamp) => timestamp > windowStart
    );

    if (recentTimestamps.length >= maxRequests) {
      const oldest = recentTimestamps[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldest + windowMs - now) / 1000)
      );
      ipBuckets.set(ip, recentTimestamps);
      return { limited: true, retryAfterSec };
    }

    recentTimestamps.push(now);
    ipBuckets.set(ip, recentTimestamps);

    // Keep memory bounded if many distinct IPs hit a single serverless instance.
    if (ipBuckets.size > 1000) {
      for (const [key, timestamps] of ipBuckets.entries()) {
        const fresh = timestamps.filter((t) => t > windowStart);
        if (fresh.length === 0) ipBuckets.delete(key);
      }
    }

    return { limited: false, retryAfterSec: 0 };
  };
}
