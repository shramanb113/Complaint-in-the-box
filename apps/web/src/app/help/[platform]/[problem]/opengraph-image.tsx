import { ImageResponse } from "next/og";
import { pickerMessages } from "@/lib/i18n/messages/picker";
import { PLATFORM_NAMES } from "@/lib/intake/platforms";
import { parseSeoRoute } from "@/lib/seo-pages";

export const alt = "Nyay Patra complaint letter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ platform: string; problem: string }> }) {
  const { platform, problem } = await params;
  const found = parseSeoRoute(platform, problem);
  const title = found ? `${PLATFORM_NAMES[found.platform]}: ${pickerMessages.en.templates[found.templateId]}` : "Nyay Patra";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fff6e0",
          border: "12px solid #111111",
          padding: 64,
          color: "#111111",
        }}
      >
        <div style={{ display: "flex", fontSize: 36, fontWeight: 800 }}>Nyay Patra</div>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.05 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 38, fontWeight: 700 }}>
          <span style={{ background: "#ffc21a", padding: "8px 20px", border: "4px solid #111111" }}>
            Free complaint letter · English + Hindi
          </span>
        </div>
      </div>
    ),
    size
  );
}
