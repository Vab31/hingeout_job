import { NextResponse } from "next/server";
import {
  clearUserSessionCookie,
  getCurrentUserSession,
  toPublicUserProfile,
} from "@/lib/auth";
import { findUserByIdFromMongo, isMongoConfigured } from "@/lib/mongodb";

export async function GET() {
  const session = await getCurrentUserSession();
  if (!session || !isMongoConfigured()) {
    return NextResponse.json({ ok: true, user: null });
  }

  const lookup = await findUserByIdFromMongo(session.userId);
  if (!lookup.ok) {
    return NextResponse.json({ ok: true, user: null });
  }

  if (!lookup.user) {
    const response = NextResponse.json({ ok: true, user: null });
    clearUserSessionCookie(response);
    return response;
  }

  return NextResponse.json({
    ok: true,
    user: toPublicUserProfile(lookup.user),
  });
}
