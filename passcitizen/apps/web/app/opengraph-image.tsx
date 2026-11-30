// The preview image shown when the site is shared on WhatsApp, Facebook, X, LinkedIn etc.
import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "PassCitizen: Life in the UK test practice, explained in your language";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const langs = ["Urdu", "Hindi", "Bengali", "Punjabi", "Arabic", "+6 more"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(160deg, #17407a 0%, #0b2248 75%)", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 800 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", }}><svg width="40" height="40" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#17407a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
          PassCitizen
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.1 }}>The Life in the UK test is in English.</div>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.1, color: "#ffb020" }}>Your tutor speaks your language.</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {langs.map((l) => (
            <div key={l} style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(255,255,255,0.14)", fontSize: 28, fontWeight: 700 }}>{l}</div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
