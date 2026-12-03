# Hingeout Platform

A weekly ranked board for student and early-career AI builds, paired with a curated jobs directory and organic SEO setup (Next.js App Router, TypeScript, Tailwind CSS, Framer Motion).

## Running Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Note: If `RESEND_API_KEY` and `GOOGLE_SHEET_WEBHOOK_URL` are left empty in `.env.local`, `/api/early-access` logs submissions to your terminal console and returns `200 OK` so local development works without external services.

---

## Receiving Early-Access Signups in Your Email Inbox (Resend)

Use [Resend](https://resend.com) (free tier: 3,000 emails/month, zero extra npm packages needed) so every **"Claim your spot before Week 1 opens"** submission arrives straight in your inbox with **Reply-To** set to the applicant's email:

1. Create a free account at [resend.com](https://resend.com) using the email address where you want to receive signups.
2. Go to **API Keys → Create API Key** and copy your key (`re_...`).
3. Add these variables to `.env.local` (and **Vercel → Settings → Environment Variables**):

   ```bash
   RESEND_API_KEY=re_your_api_key
   EARLY_ACCESS_TO_EMAIL=your-inbox@gmail.com
   # Optional once you verify a custom domain in Resend (defaults to onboarding@resend.dev):
   # EARLY_ACCESS_FROM_EMAIL="Hingeout <hello@yourdomain.com>"
   ```

> Note: Before verifying a custom domain in Resend, `onboarding@resend.dev` can only send to the email address tied to your Resend account — which works immediately for receiving notifications in your own inbox.

---

## Setting Up the Google Sheet + Apps Script Webhook

Use a free Google Apps Script web app to append early-access signups straight into a Google Sheet without a database:

1. **Create a Google Sheet** and name the first row columns in `Sheet1`:
   `submittedAt | fullName | email | phone | college | yearOfStudy | interest | message | source`
2. Open **Extensions → Apps Script** from the sheet menu and paste:

   ```javascript
   function doPost(e) {
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       var data = JSON.parse(e.postData.contents || "{}");

       sheet.appendRow([
         data.submittedAt || new Date().toISOString(),
         data.fullName || "",
         data.email || "",
         data.phone || "",
         data.college || "",
         data.yearOfStudy || "",
         data.interest || "",
         data.message || "",
         data.source || "hingeout-landing",
       ]);

       return ContentService
         .createTextOutput(JSON.stringify({ ok: true }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }
   ```

3. Click **Deploy → New deployment**:
   - **Select type:** Web app
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Authorize the script when prompted and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
5. Add it to `.env.local` (and Vercel Environment Variables):

   ```bash
   GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

---

## Setting Up Job Visit & Click Tracking (Google Sheet Webhook)

Track job page visits (`job_view`), external Apply clicks (`job_apply_click`), and Share clicks (`job_share_click`) in a Google Sheet:

1. **Create a Google Sheet** (or a new spreadsheet) and name the first row columns in `Sheet1`:
   `timestamp | event | slug | jobTitle | company | label | targetUrl | ref | utmMedium | utmCampaign | referrer | path | userAgent`
2. Open **Extensions → Apps Script** from the sheet menu and paste:

   ```javascript
   function doPost(e) {
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       var data = JSON.parse(e.postData.contents || "{}");

       sheet.appendRow([
         data.timestamp || new Date().toISOString(),
         data.event || "",
         data.slug || "",
         data.jobTitle || "",
         data.company || "",
         data.label || "",
         data.targetUrl || "",
         data.ref || "",
         data.utmMedium || "",
         data.utmCampaign || "",
         data.referrer || "",
         data.path || "",
         data.userAgent || "",
       ]);

       return ContentService
         .createTextOutput(JSON.stringify({ ok: true }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }
   ```

3. Click **Deploy → New deployment** → **Web app** (**Execute as:** Me, **Who has access:** Anyone), authorize it, and copy the Web app URL.
4. Add it to `.env.local` (and Vercel Environment Variables):

   ```bash
   GOOGLE_SHEET_TRACKING_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_TRACKING_SCRIPT_ID/exec
   ```

> Tip: Copied captions and LinkedIn share buttons automatically append `?ref=share` or `?ref=linkedin` to the job URL so you can filter visits by source in the `ref` column (you can also append custom tags like `?ref=whatsapp` or `?ref=telegram` when posting links manually).

---

## Setting Up the Cal.com Booking Link

1. Create a free account at [Cal.com](https://cal.com) (or Calendly).
2. Create an Event Type (for example, **15 Min Student Intro**).
3. Copy your public event URL (e.g., `https://cal.com/your-handle/15min`).
   - *Tip for dark mode*: you can append `?theme=dark` on Cal.com links if you want the embedded scheduler to match the dark surface.
4. Set `NEXT_PUBLIC_BOOKING_URL` in `.env.local` (and in Vercel):

   ```bash
   NEXT_PUBLIC_BOOKING_URL=https://cal.com/your-handle/15min
   ```

The **Book a slot** section on `/` will automatically render the inline `<iframe>` alongside an **Open in new tab** fallback button.

---

## Adding a New Job

Append one object to the `jobs` array in [`data/jobs.ts`](data/jobs.ts). The `/jobs` list, `/jobs/[slug]` page, `sitemap.xml`, `JobPosting` JSON-LD, and `next/og` social image update automatically on the next build.

## Deploying to Vercel

1. Push branch `feature/blog-jobs-seo` (or merge to `main`) to GitHub/GitLab/Bitbucket.
2. Import the repository in Vercel (**Add New → Project**).
3. Add `RESEND_API_KEY`, `EARLY_ACCESS_TO_EMAIL` (and optionally `EARLY_ACCESS_FROM_EMAIL`, `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_TRACKING_WEBHOOK_URL`, `NEXT_PUBLIC_BOOKING_URL`) under **Settings → Environment Variables**.
4. Deploy with the default Next.js build settings (`npm run build`).
