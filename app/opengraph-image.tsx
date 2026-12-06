import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site";

export const alt = `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#07090d",
          color: "#f8fafc",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(56, 189, 248, 0.2), transparent 45%)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: "#0e131b",
                border: "2px solid rgba(56, 189, 248, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 700,
                color: "#38bdf8",
              }}
            >
              H
            </div>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {SITE_CONFIG.name}
            </span>
          </div>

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
            Jobs &amp; Internships
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            Verified jobs, internships, and off-campus opportunities.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#94a3b8",
              maxWidth: "860px",
            }}
          >
            Direct apply links, curated fresher drives, and early-career roles
            updated regularly.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#38bdf8",
          }}
        >
          <span>hingeout.com</span>
          <span style={{ color: "#94a3b8" }}>
            Browse open roles &amp; job alerts
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
