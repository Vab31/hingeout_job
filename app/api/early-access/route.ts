import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { createRateLimiter, getClientIp, sanitizeField } from "@/lib/api-utils";
import { isMongoConfigured, saveEarlyAccessToMongo } from "@/lib/mongodb";
import { SITE_CONFIG } from "@/lib/site";

export interface EarlyAccessPayload {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest:
    | "Internships"
    | "Full-time jobs"
    | "Jobs & internships"
    | "Building with AI"
    | "Both";
  message?: string;
  website?: string; // Honeypot field
}

const VALID_INTERESTS = new Set([
  "Internships",
  "Full-time jobs",
  "Jobs & internships",
  "Building with AI",
  "Both",
]);

const isRateLimited = createRateLimiter(10 * 60 * 1000, 5);

interface EarlyAccessRecord {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest: string;
  message: string;
  submittedAt: string;
  source: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  toEmail: string;
  fromEmail: string;
}

async function sendEmailViaSmtp(
  record: EarlyAccessRecord,
  smtp: SmtpConfig
): Promise<boolean> {
  const subject = `[Hingeout Early Access] ${record.fullName} — ${record.interest}`;

  const text = [
    "New Hingeout Early Access Signup",
    "================================",
    `Full Name: ${record.fullName}`,
    `Email: ${record.email}`,
    `Phone / WhatsApp: ${record.phone}`,
    `College / University: ${record.college}`,
    `Year of Study: ${record.yearOfStudy}`,
    `Interested In: ${record.interest}`,
    `Message: ${record.message || "(none)"}`,
    `Submitted At: ${record.submittedAt}`,
  ].join("\n");

  const html = `
    <div style="font-family:ui-sans-serif,system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#0e131b;color:#f1f5f9;border-radius:12px;border:1px solid #1e293b;">
      <h2 style="margin:0 0 16px;font-size:20px;color:#38bdf8;">New Early Access Signup</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;">
        <tr><td style="padding:6px 0;color:#94a3b8;width:150px;">Full name</td><td style="padding:6px 0;color:#f8fafc;font-weight:600;">${escapeHtml(record.fullName)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(record.email)}" style="color:#38bdf8;">${escapeHtml(record.email)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Phone / WhatsApp</td><td style="padding:6px 0;color:#f8fafc;">${escapeHtml(record.phone)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">College / University</td><td style="padding:6px 0;color:#f8fafc;">${escapeHtml(record.college)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Year of study</td><td style="padding:6px 0;color:#f8fafc;">${escapeHtml(record.yearOfStudy)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Interested in</td><td style="padding:6px 0;color:#f8fafc;">${escapeHtml(record.interest)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;vertical-align:top;">Message</td><td style="padding:6px 0;color:#f8fafc;">${record.message ? escapeHtml(record.message) : "<span style='color:#64748b;'>(none)</span>"}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Submitted at</td><td style="padding:6px 0;color:#94a3b8;">${escapeHtml(record.submittedAt)}</td></tr>
      </table>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    await transporter.sendMail({
      from: smtp.fromEmail,
      to: smtp.toEmail,
      replyTo: record.email,
      subject,
      text,
      html,
    });

    return true;
  } catch (error) {
    console.error("[early-access] Failed to send email via SMTP:", error);
    return false;
  }
}

async function sendToWebhook(
  record: EarlyAccessRecord,
  webhookUrl: string
): Promise<boolean> {
  try {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(record),
      redirect: "follow",
    });

    if (!webhookResponse.ok) {
      console.error(
        "[early-access] Webhook returned non-OK status:",
        webhookResponse.status
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("[early-access] Failed to forward to webhook:", error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  const rateCheck = isRateLimited(clientIp, now);

  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSec),
        },
      }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silently accept & discard honeypot spam submissions.
  const honeypot = sanitizeField(body.website, 200);
  if (honeypot.length > 0) {
    return NextResponse.json({
      ok: true,
      message: "You are on the early-access list.",
    });
  }

  const fullName = sanitizeField(body.fullName, 120);
  const email = sanitizeField(body.email, 160);
  const phone = sanitizeField(body.phone, 40);
  const college = sanitizeField(body.college, 160);
  const yearOfStudy = sanitizeField(body.yearOfStudy, 60);
  const interest = sanitizeField(body.interest, 60);
  const message = sanitizeField(body.message, 1000);

  if (!fullName || fullName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone or WhatsApp number." },
      { status: 400 }
    );
  }

  if (!college || college.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your college or university." },
      { status: 400 }
    );
  }

  if (!yearOfStudy) {
    return NextResponse.json(
      { ok: false, error: "Please select your year of study." },
      { status: 400 }
    );
  }

  if (!VALID_INTERESTS.has(interest)) {
    return NextResponse.json(
      { ok: false, error: "Please select what you are interested in." },
      { status: 400 }
    );
  }

  const record = {
    fullName,
    email,
    phone,
    college,
    yearOfStudy,
    interest,
    message,
    submittedAt: new Date(now).toISOString(),
    source: "hingeout-landing",
  };

  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const parsedPort = Number(process.env.SMTP_PORT?.trim() || "465");
  const smtpPort =
    Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  const smtpUser = process.env.SMTP_USER?.trim() || "";
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, "") || "";
  const toEmail =
    process.env.EARLY_ACCESS_TO_EMAIL?.trim() ||
    smtpUser ||
    SITE_CONFIG.contactEmail;
  const fromEmail =
    process.env.EARLY_ACCESS_FROM_EMAIL?.trim() ||
    (smtpUser ? `Hingeout Early Access <${smtpUser}>` : SITE_CONFIG.contactEmail);
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL?.trim();

  const smtpReady = Boolean(smtpUser && smtpPass && toEmail);
  const webhookReady = Boolean(webhookUrl);
  const mongoReady = isMongoConfigured();

  if (!smtpReady && !webhookReady && !mongoReady) {
    console.info(
      "[early-access] Neither MongoDB, SMTP_USER+SMTP_PASS, nor GOOGLE_SHEET_WEBHOOK_URL is set; logging submission locally:",
      record
    );
    return NextResponse.json({
      ok: true,
      mode: "local",
      message: "You are on the early-access list.",
    });
  }

  const tasks: Array<Promise<{ channel: string; ok: boolean }>> = [];

  if (mongoReady) {
    tasks.push(
      saveEarlyAccessToMongo(record).then((ok) => ({
        channel: "mongodb",
        ok,
      }))
    );
  }

  if (smtpReady) {
    tasks.push(
      sendEmailViaSmtp(record, {
        host: smtpHost,
        port: smtpPort,
        user: smtpUser,
        pass: smtpPass,
        toEmail,
        fromEmail,
      }).then((ok) => ({
        channel: "smtp",
        ok,
      }))
    );
  }

  if (webhookReady && webhookUrl) {
    tasks.push(
      sendToWebhook(record, webhookUrl).then((ok) => ({
        channel: "webhook",
        ok,
      }))
    );
  }

  const results = await Promise.all(tasks);
  const succeeded = results.filter((r) => r.ok).map((r) => r.channel);

  if (succeeded.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save or send your signup right now. Please try again in a moment.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    mode: "live",
    channels: succeeded,
    message: "You are on the early-access list.",
  });
}
