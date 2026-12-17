import { ImageResponse } from "next/og";

// Node.js runtime (not edge): keeps the whole app off the edge runtime,
// so static generation stays enabled everywhere and the build emits no
// "edge runtime disables static generation" warning. ImageResponse
// renders identically here.
export const runtime = "nodejs";
export const alt = "Dr Deepika Chandra Clinic — A calm space to be heard";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FAF6F0", fontFamily: "Georgia, serif" }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: "#3F6657", color: "#FAF6F0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>DC</div>
        <div style={{ marginTop: 36, fontSize: 64, color: "#1F3A33", textAlign: "center" }}>Dr Deepika Chandra Clinic</div>
        <div style={{ marginTop: 16, fontSize: 32, color: "#A9552F", fontStyle: "italic" }}>A calm space to be heard</div>
        <div style={{ marginTop: 28, fontSize: 24, color: "#5B6B65", fontFamily: "sans-serif" }}>Therapy · Online &amp; in-person · English &amp; Hindi</div>
      </div>
    ),
    size
  );
}
