import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "PassCitizen",
  description: "Life in the UK test practice with an AI tutor that explains every answer in your language.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif", color: "#121826" }}>
        {children}
      </body>
    </html>
  );
}
