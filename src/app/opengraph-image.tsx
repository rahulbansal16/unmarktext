import { ImageResponse } from "next/og";

export const alt = "Unmark Text — clean the marks you cannot see";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f7f7f3", color: "#11110f", padding: "64px 72px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "sans-serif", fontSize: 24, fontWeight: 600 }}>
        <div style={{ width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", background: "#11110f", color: "#f7f7f3", fontFamily: "serif", fontSize: 28, fontStyle: "italic" }}>U</div>
        Unmark Text
      </div>
      <div style={{ maxWidth: 900, display: "flex", flexDirection: "column" }}>
        <div style={{ color: "#2357ff", fontFamily: "monospace", fontSize: 18, letterSpacing: 3, textTransform: "uppercase" }}>Free · private · open source</div>
        <div style={{ marginTop: 24, fontFamily: "serif", fontSize: 84, lineHeight: 0.98, letterSpacing: -4 }}>Clean the marks you cannot see.</div>
      </div>
      <div style={{ width: "100%", borderTop: "2px solid #11110f" }} />
    </div>,
    size
  );
}
