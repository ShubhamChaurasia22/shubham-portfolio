import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#d3cbc2",
          border: "12px solid #1d1d1b",
          position: "relative",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "18px",
            right: "18px",
            width: "20px",
            height: "20px",
            borderRadius: "9999px",
            backgroundColor: "#b43b24",
          }}
        />
        <span
          style={{
            fontSize: "78px",
            fontWeight: 700,
            color: "#1d1d1b",
            letterSpacing: "-4px",
          }}
        >
          SC
        </span>
      </div>
    ),
    { ...size }
  );
}
