# Hingeout Platform

A curated jobs, internships, and early-career opportunities platform with organic SEO, email job alerts, and private visitor analytics (Next.js App Router, TypeScript, Tailwind CSS, Framer Motion).

> Note: The archived "Show Your Product" / weekly AI builds leaderboard phase is preserved on Git branch `archive/ai-builds-leaderboard`.

## Running Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Note: If `SMTP_USER` / `SMTP_PASS` and `GOOGLE_SHEET_WEBHOOK_URL` are left empty in `.env.local`, `/api/early-access` logs submissions to your terminal console and returns `200 OK` so local development works without external services.

---

## Receiving Early-Access Signups in Your Email Inbox (Gmail SMTP + App Password)

`/api/early-access` uses `nodemailer` over SMTP so every job alert signup arrives straight in your Gmail inbox with **Reply-To** set to the applicant's email:

1. Enable **2-Step Verification** on your Google Account (`dharanastudy@gmail.com`).
2. Create a 16-character **App Password** under **Google Account → Security → App passwords**.
3. Add these variables to `.env.local` (and **Vercel → Settings → Environment Variables**):

   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=dharanastudy@gmail.com
   SMTP_PASS=your-16-char-app-password
   EARLY_ACCESS_TO_EMAIL=dharanastudy@gmail.com
   ```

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

## Setting Up Visitor Analytics & `/dashboard` (Google Sheet Webhook)

Track site-wide visits (`page_view`), job views (`job_view`), external Apply clicks (`job_apply_click`), and Share clicks (`job_share_click`) in a Google Sheet and display them live at `/dashboard`:

1. **Create a Google Sheet** (or use your existing tracking sheet) and ensure the first row columns in `Sheet1` are:
   `timestamp | event | slug | jobTitle | company | label | targetUrl | ref | utmMedium | utmCampaign | referrer | path | userAgent | visitorId`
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
         data.visitorId || "",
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

   function doGet(e) {
     try {
       var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
       var values = sheet.getDataRange().getValues();
       if (values.length <= 1) {
         return ContentService
           .createTextOutput(JSON.stringify({ ok: true, rows: [] }))
           .setMimeType(ContentService.MimeType.JSON);
       }

       var headers = values[0];
       var rows = [];
       var limit = Math.min(Number((e && e.parameter && e.parameter.limit) || 2500), values.length - 1);
       var start = Math.max(1, values.length - limit);

       for (var i = start; i < values.length; i++) {
         var rowObj = {};
         for (var j = 0; j < headers.length; j++) {
           rowObj[String(headers[j]).trim()] = values[i][j];
         }
         rows.push(rowObj);
       }

       return ContentService
         .createTextOutput(JSON.stringify({ ok: true, rows: rows }))
         .setMimeType(ContentService.MimeType.JSON);
     } catch (err) {
       return ContentService
         .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
         .setMimeType(ContentService.MimeType.JSON);
     }
   }
   ```

3. Click **Deploy → Manage deployments → Edit → New version** (or **New deployment** → **Web app**, **Execute as:** Me, **Who has access:** Anyone), authorize it, and copy the Web app URL.
4. Add it to `.env.local` (and Vercel Environment Variables):

   ```bash
   GOOGLE_SHEET_TRACKING_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_TRACKING_SCRIPT_ID/exec
   # Required to sign into /dashboard
   DASHBOARD_USERNAME=dharanastudy@gmail.com
   DASHBOARD_PASSWORD=your-secret-password
   ```

> Tip: Copied captions and LinkedIn share buttons automatically append `?ref=share` or `?ref=linkedin` to the job URL so you can filter visits by source in the `ref` column (you can also append custom tags like `?ref=whatsapp` or `?ref=telegram` when posting links manually).

---

## Adding a New Job

Append one object to the `jobs` array in [`data/jobs.ts`](data/jobs.ts). The `/jobs` list, `/jobs/[slug]` page, `sitemap.xml`, `JobPosting` JSON-LD, and `next/og` social image update automatically on the next build.

## Deploying to Vercel

1. Push branch `feature/blog-jobs-seo` (or merge to `main`) to GitHub/GitLab/Bitbucket.
2. Import the repository in Vercel (**Add New → Project**).
3. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EARLY_ACCESS_TO_EMAIL`, `DASHBOARD_USERNAME`, `DASHBOARD_PASSWORD` (and optionally `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_TRACKING_WEBHOOK_URL`) under **Settings → Environment Variables**.
4. Deploy with the default Next.js build settings (`npm run build`).
