import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SITE } from "../lib/site.ts";
import "./globals.css";

// Self-hosted at build time by Next.js: no request to Google from the visitor's browser.
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-sans", display: "swap" });

const title = "PassCitizen: Life in the UK Test Practice, Explained in Your Language";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: "%s · PassCitizen" },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "Life in the UK test", "Life in the UK practice test", "Life in the UK mock test", "British citizenship test",
    "ILR test", "Life in the UK test in Urdu", "Life in the UK test in Hindi", "Life in the UK test in Bengali",
    "Life in the UK test in Arabic", "Life in the UK test questions",
  ],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title,
    description: SITE.description,
    url: "/",
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title, description: SITE.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0f2d57", width: "device-width", initialScale: 1 };

const organisation = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon.png` },
    { "@type": "WebSite", "@id": `${SITE.url}/#site`, name: SITE.name, url: SITE.url, inLanguage: "en-GB", publisher: { "@id": `${SITE.url}/#org` } },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={sans.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />
        <header className="header">
          <div className="wrap">
            <a className="brand" href="/" aria-label="PassCitizen home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.png" alt="" width={34} height={34} />
              PassCitizen
            </a>
            <nav className="nav" aria-label="Main">
              <a href="/#how">How it works</a>
              <a href="/#languages">Languages</a>
              <a href="/#pricing">Pricing</a>
              <a href="/#faq">FAQ</a>
            </nav>
            <a className="btn btn-primary" href={SITE.appUrl || "/#get-app"}>Start free</a>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap">
            <div>
              <strong style={{ color: "#fff", fontSize: "1.1rem" }}>PassCitizen</strong>
              <p style={{ marginTop: 8 }}>Life in the UK test practice, explained in your language.</p>
              <small>
                PassCitizen is an independent study app. It is not affiliated with or endorsed by the Home Office or the
                official test provider. Practice questions are original and based on the official handbook.
              </small>
            </div>
            <div>
              <nav aria-label="Footer">
                <a href="/#faq">FAQ</a>
                <a href="/privacy">Privacy policy</a>
                <a href="/terms">Terms of use</a>
                <a href="/delete-account">Delete account</a>
              </nav>
              <small>© 2026 {SITE.name}</small>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
