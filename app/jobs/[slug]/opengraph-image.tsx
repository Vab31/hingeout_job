import { ImageResponse } from "next/og";
import { getJobBySlug, isJobExpired, jobs } from "@/data/jobs";
import { SITE_CONFIG } from "@/lib/site";

export const alt = "Hingeout Job Posting";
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
          backgroundColor: "#07090d",
          color: "#f8fafc",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(56, 189, 248, 0.16), transparent 45%), radial-gradient(circle at 15% 90%, rgba(129, 140, 248, 0.14), transparent 45%)",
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
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#0e131b",
                border: "2px solid rgba(56, 189, 248, 0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "20px",
                fontWeight: 700,
                color: "#38bdf8",
              }}
            >
              H
            </div>
            <span style={{ fontSize: "24px", fontWeight: 700 }}>
              {SITE_CONFIG.name} Jobs
            </span>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: "9999px",
                backgroundColor: "rgba(56, 189, 248, 0.14)",
                border: "1px solid rgba(56, 189, 248, 0.35)",
                color: "#7dd3fc",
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
                backgroundColor: "rgba(30, 41, 59, 0.8)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
                color: "#cbd5e1",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              {type}
            </span>
            {expired ? (
              <span
                style={{
                  padding: "8px 18px",
                  borderRadius: "9999px",
                  backgroundColor: "rgba(245, 158, 11, 0.16)",
                  border: "1px solid rgba(245, 158, 11, 0.4)",
                  color: "#fcd34d",
                  fontSize: "20px",
                  fontWeight: 600,
                }}
              >
                Closed
              </span>
            ) : null}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 600,
              color: "#38bdf8",
            }}
          >
            {company}
          </div>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              maxWidth: "1000px",
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "24px",
              fontSize: "24px",
              color: "#94a3b8",
            }}
          >
            <span>{location}</span>
            {salary ? (
              <span style={{ color: "#6ee7b7", fontWeight: 600 }}>{salary}</span>
            ) : null}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: "22px",
            fontSize: "20px",
            color: "#94a3b8",
          }}
        >
          <span>hingeout.dev/jobs/{slug}</span>
          <span style={{ color: "#e2e8f0", fontWeight: 600 }}>
            View role & apply →
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
