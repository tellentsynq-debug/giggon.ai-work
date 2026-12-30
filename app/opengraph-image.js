import { ImageResponse } from "next/og";

export const alt = "Giggy: clock in, get paid";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const character = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 34"><path fill="#0A0A0B" fill-rule="evenodd" d="M13 12h4a11 11 0 0 1 0 22h-4a11 11 0 0 1 0-22zM11.5 18.5a2 2 0 0 0-2 2v5a2 2 0 0 0 4 0v-5a2 2 0 0 0-2-2zM18.5 18.5a2 2 0 0 0-2 2v5a2 2 0 0 0 4 0v-5a2 2 0 0 0-2-2z"/><path d="M5 13C5 6 9.5 2 15 2C20.5 2 25 6 25 13Z" fill="#24509E"/><rect x="13.3" y="0.6" width="3.4" height="11.4" rx="1.7" fill="#5072B1"/><rect x="1" y="10.8" width="28" height="3.6" rx="1.8" fill="#24509E"/></svg>`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 88px",
          background: "#FFE08A",
          color: "#0A0A0B",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 128, lineHeight: 1.05, letterSpacing: "-0.045em" }}>
            <span>Clock in,</span>
            <span>get paid.</span>
          </div>
          <span style={{ fontSize: 34, color: "#27272A" }}>Giggy. On-site work across Canada</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={300} height={340} src={`data:image/svg+xml,${encodeURIComponent(character)}`} />
      </div>
    ),
    size,
  );
}
