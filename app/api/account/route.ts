import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserSession, toPublicUserProfile } from "@/lib/auth";
import { sanitizeField } from "@/lib/api-utils";
import {
  isMongoConfigured,
  saveNewsletterSubscriberToMongo,
  updateUserProfileInMongo,
} from "@/lib/mongodb";
import {
  parseNewsletterFields,
  parseRolePreference,
} from "@/lib/newsletter";

export async function PATCH(request: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Please sign in first." },
      { status: 401 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not configured." },
      { status: 500 },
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

  const name = sanitizeField(body.name, 120);
  const college = sanitizeField(body.college, 160);
  const graduationYear = sanitizeField(body.graduationYear, 40);
  const fields = parseNewsletterFields(body.fields);
  const rolePreference = parseRolePreference(body.rolePreference);
  const syncNewsletter = body.syncNewsletter !== false;

  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 },
    );
  }

  if (fields.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Select at least one job field." },
      { status: 400 },
    );
  }

  const nowIso = new Date().toISOString();
  const updated = await updateUserProfileInMongo(
    session.userId,
    {
      name,
      college,
      graduationYear,
      fields,
      rolePreference,
    },
    nowIso,
  );

  if (!updated) {
    return NextResponse.json(
      { ok: false, error: "Could not save your profile right now." },
      { status: 502 },
    );
  }

  if (syncNewsletter) {
    await saveNewsletterSubscriberToMongo({
      email: updated.email,
      fields,
      rolePreference,
      sourceJobSlug: "",
      sourceJobTitle: "",
      sourceCompany: "",
      sourceCategory: "Account Profile",
      unsubscribeToken: randomBytes(24).toString("hex"),
      nowIso,
    });
  }

  return NextResponse.json({
    ok: true,
    user: toPublicUserProfile(updated),
  });
}
