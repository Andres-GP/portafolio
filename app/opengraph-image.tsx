import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

export const alt = `${profile.short} · AI Engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0a0a0a", color: "#f2f2f0", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: "rgba(242,242,240,.55)" }}>
          <span>AI Engineer · LLMs · Agents · RAG</span>
          <div style={{ display: "flex", width: 64, height: 64, borderRadius: 999, border: "3px solid #f2f2f0", overflow: "hidden" }}>
            <div style={{ width: 32, height: 64 }} />
            <div style={{ width: 32, height: 64, background: "#f2f2f0" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -6, lineHeight: 0.95 }}>{profile.short}</div>
          <div style={{ fontSize: 44, marginTop: 24, color: "rgba(242,242,240,.75)", letterSpacing: -1 }}>I build AI systems that don’t fall apart in prod.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "rgba(242,242,240,.5)" }}>
          <span>Python · TypeScript · Claude · MCP · AWS · OCI</span>
          <span>Bogotá · Remote</span>
        </div>
      </div>
    ),
    size,
  );
}
