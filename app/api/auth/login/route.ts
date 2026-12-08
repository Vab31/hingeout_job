import { NextRequest, NextResponse } from "next/server";
import {
  attachUserSessionCookie,
  toPublicUserProfile,
  verifyPassword,
} from "@/lib/auth";
import {
  createRateLimiter,
  getClientIp,
  parseValidJobSlugs,
  sanitizeField,
} from "@/lib/api-utils";
import {
  findUserByEmailFromMongo,
  isMongoConfigured,
  mergeSavedSlugsInMongo,
} from "@/lib/mongodb";

const isRateLimited = createRateLimiter(15 * 60 * 1000, 12);

export async function POST(request: NextRequest) {
  const now = Date.now();
  const rateCheck = isRateLimited(getClientIp(request), now);
  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many sign-in attempts. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSec) },
      },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const email = sanitizeField(body.email, 160).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const localSavedSlugs = parseValidJobSlugs(body.localSavedSlugs);

  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Please enter both email and password." },
      { status: 400 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not configured on the server." },
      { status: 500 },
    );
  }

  const lookup = await findUserByEmailFromMongo(email);
  if (!lookup.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to reach the database right now. Please try again.",
      },
      { status: 502 },
    );
  }

  if (!lookup.user || !verifyPassword(password, lookup.user.passwordHash)) {
    return NextResponse.json(
      { ok: false, error: "Invalid email or password." },
      { status: 401 },
    );
  }

  const nowIso = new Date(now).toISOString();
  const syncedUser =
    localSavedSlugs.length > 0
      ? (await mergeSavedSlugsInMongo(lookup.user.id, localSavedSlugs, nowIso)) ??
        lookup.user
      : lookup.user;

  const response = NextResponse.json({
    ok: true,
    user: toPublicUserProfile(syncedUser),
  });
  attachUserSessionCookie(response, syncedUser.id, syncedUser.email);
  return response;
}
