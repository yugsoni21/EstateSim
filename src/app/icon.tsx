import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at top, rgba(255,255,255,0.18), rgba(0,0,0,1) 60%)",
          color: "white",
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          borderRadius: 8,
        }}
      >
        EA
      </div>
    ),
    size
  );
}

