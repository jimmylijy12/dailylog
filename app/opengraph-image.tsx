import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#fdfcfa",
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: 22,
            background: "#d9640f",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
          }}
        >
          <svg
            width="52"
            height="52"
            viewBox="0 0 16 16"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 2.5h4.5a1.5 1.5 0 0 1 1.5 1.5v9.5a1 1 0 0 0-1-1H2.5z" />
            <path d="M13.5 2.5H9a1.5 1.5 0 0 0-1.5 1.5v9.5a1 1 0 0 1 1-1h5z" />
          </svg>
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 700,
            color: "#21201c",
            letterSpacing: "-0.02em",
          }}
        >
          DailyLog
        </div>
        <div
          style={{
            fontSize: 30,
            color: "#7d7568",
            marginTop: 16,
          }}
        >
          Your day, captured.
        </div>
      </div>
    ),
    size
  );
}
