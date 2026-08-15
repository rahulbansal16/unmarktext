import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#11110f", color: "#f7f7f3", fontFamily: "serif", fontSize: 22, fontStyle: "italic" }}>U</div>,
    size
  );
}
