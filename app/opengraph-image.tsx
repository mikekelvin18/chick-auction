import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Name Kelvin's Chicks!";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#FFF8E7",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Green top bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 110,
            background: "#7EC850",
            borderBottom: "8px solid #2C1810",
            display: "flex",
          }}
        />

        {/* Green bottom bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            background: "#7EC850",
            borderTop: "8px solid #2C1810",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: 36, color: "#fff", fontWeight: 800, letterSpacing: 2 }}>
            chick-auction.vercel.app
          </span>
        </div>

        {/* Outer border */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "12px solid #2C1810",
            display: "flex",
          }}
        />

        {/* Main content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            padding: "0 60px",
            marginTop: 20,
          }}
        >
          {/* Chick emojis */}
          <div style={{ fontSize: 96, display: "flex", gap: 8, lineHeight: 1 }}>
            🐣🐣🐣🐣🐣
          </div>

          {/* Title */}
          <div
            style={{
              fontSize: 80,
              fontWeight: 900,
              color: "#2C1810",
              textAlign: "center",
              lineHeight: 1.05,
              textShadow: "4px 4px 0 #FFD700",
            }}
          >
            Name Kelvin&apos;s Chicks!
          </div>

          {/* Subtitle */}
          <div
            style={{
              fontSize: 34,
              color: "#5AA832",
              fontWeight: 800,
              textAlign: "center",
            }}
          >
            Bid or suggest a name for our baby chicks! 🌿
          </div>

          {/* Charity pill */}
          <div
            style={{
              background: "#fff0f5",
              border: "5px solid #e8a0b4",
              borderRadius: 50,
              padding: "10px 36px",
              fontSize: 26,
              fontWeight: 800,
              color: "#b5004f",
            }}
          >
            ❤️ All bids donated to World Vision &amp; Campfires for Christ
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
