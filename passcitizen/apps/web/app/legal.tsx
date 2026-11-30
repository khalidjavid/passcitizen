import type { ReactNode } from "react";
import { SITE } from "../lib/site.ts";

// Shared layout for the privacy policy and terms pages.
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "40px 20px 64px", lineHeight: 1.6, fontSize: "1.02rem" }}>
      <p style={{ margin: 0 }}>
        <a href="/" style={{ color: "#17407a", fontWeight: 700, textDecoration: "none" }}>PassCitizen</a>
      </p>
      <h1 style={{ fontSize: "2rem", lineHeight: 1.2, marginBottom: 4 }}>{title}</h1>
      <p style={{ color: "#566074", marginTop: 0 }}>Last updated {SITE.updated}</p>
      {children}
      <hr style={{ border: 0, borderTop: "1px solid #dfe4ec", margin: "40px 0 16px" }} />
      <p style={{ color: "#566074", fontSize: "0.9rem" }}>
        <a href="/privacy" style={{ color: "#17407a" }}>Privacy policy</a> · <a href="/terms" style={{ color: "#17407a" }}>Terms of use</a> ·{" "}
        Independent study app, not affiliated with the Home Office.
      </p>
    </main>
  );
}

export const h2 = { fontSize: "1.25rem", marginTop: 32 } as const;
