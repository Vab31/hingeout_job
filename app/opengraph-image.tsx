import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site";

export const alt = `${SITE_CONFIG.name} — Discover Jobs & Internships`;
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
          backgroundColor: "#F8FAFC",
          color: "#0F172A",
          backgroundImage:
            "radial-gradient(circle at 86% 14%, rgba(79, 70, 229, 0.12), transparent 45%), radial-gradient(circle at 12% 88%, rgba(37, 99, 235, 0.10), transparent 45%)",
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
                background: "linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              H
            </div>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#0F172A",
              }}
            >
              HingeOut
            </span>
          </div>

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
              color: "#0F172A",
            }}
          >
            Discover opportunities. Build your career.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#475569",
              maxWidth: "860px",
            }}
          >
            Explore jobs, internships, and career resources from companies that
            are hiring.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E2E8F0",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#475569",
          }}
        >
          <span>Direct company career portal links</span>
          <span style={{ fontWeight: 600, color: "#4F46E5" }}>
            hingeout.com
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
