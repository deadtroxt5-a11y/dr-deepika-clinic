import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** Site favicon (served at /favicon.ico). Exists so browsers never hit a
 *  404 on page load — that console error was costing Lighthouse
 *  best-practices points on every page. Palette matches opengraph-image. */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex",
          alignItems: "center", justifyContent: "center",
          background: "#3F6657", color: "#FAF6F0",
          fontFamily: "Georgia, serif", fontSize: 34,
        }}
      >
        DC
      </div>
    ),
    size
  );
}
