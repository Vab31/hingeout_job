import { ImageResponse } from "next/og";
import { getJobBySlug, isJobExpired, jobs } from "@/data/jobs";
import { SITE_CONFIG } from "@/lib/site";

export const alt = "HingeOut Job Posting";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export async function generateStaticParams() {
  return jobs.map((job) => ({
    slug: job.slug,
  }));
}

export default async function JobOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  const title = job?.title ?? "Open Role";
  const company = job?.company ?? SITE_CONFIG.name;
  const location = job?.location ?? "Remote";
  const workMode = job?.workMode ?? "Remote";
  const type = job?.type ?? "Full-time";
  const salary = job?.salary;
  const expired = job ? isJobExpired(job) : false;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px",
          backgroundColor: "#F8FAFC",
          color: "#0F172A",
          backgroundImage:
            "radial-gradient(circle at 86% 16%, rgba(79, 70, 229, 0.12), transparent 45%), radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.10), transparent 45%)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "11px",
                background: "linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              H
            </div>
            <span style={{ fontSize: "24px", fontWeight: 700, color: "#0F172A" }}>
              HingeOut Jobs
            </span>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: "9999px",
                backgroundColor: "#EEF2FF",
                border: "1px solid #C7D2FE",
                color: "#4F46E5",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              {workMode}
            </span>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: "9999px",
                backgroundColor: "#FFFFFF",
                border: "1px solid #E2E8F0",
                color: "#475569",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              {type}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#4F46E5",
            }}
          >
            {company}
          </div>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              maxWidth: "1000px",
              color: "#0F172A",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              gap: "24px",
              fontSize: "24px",
              color: "#475569",
            }}
          >
            <span>{location}</span>
            {salary ? <span style={{ color: "#16A34A", fontWeight: 600 }}>{salary}</span> : null}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E2E8F0",
            paddingTop: "22px",
            fontSize: "20px",
            color: "#475569",
          }}
        >
          <span>{expired ? "Archived listing" : "Apply via official company portal"}</span>
          <span style={{ fontWeight: 600, color: "#4F46E5" }}>
            hingeout.com/jobs
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
