// Business details shown on the website and in the legal pages.
// Set these in apps/web/.env.local (and in Vercel) before launch. Until then the pages show
// a bracketed placeholder so a missing detail is obvious.
export const SITE = {
  name: "PassCitizen",
  company: process.env.NEXT_PUBLIC_COMPANY_NAME || "[company name]",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "[registered address]",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "[contact email]",
  /** Public address of this website (used for canonical links, sitemap and sharing previews). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  /** The web version of the app. Empty = not live yet, so buttons point to the "get the app" section. */
  appUrl: process.env.NEXT_PUBLIC_APP_URL || (process.env.NODE_ENV === "development" ? "http://localhost:8081" : ""),
  launch: "January 2027",
  updated: "30 November 2026",
  description:
    "Practise for the Life in the UK test in English, then understand every answer in Urdu, Hindi, Bengali, Punjabi, Arabic and 6 more languages. Timed 24-question mock tests. Free to start.",
};

/** Facts about the official test, shown on the page and given to search and AI engines. */
export const TEST_FACTS = [
  { label: "Questions", value: "24", note: "multiple choice" },
  { label: "Time allowed", value: "45 min", note: "for the whole test" },
  { label: "Pass mark", value: "18 / 24", note: "75% correct" },
  { label: "Cost per attempt", value: "£50", note: "paid when you book" },
];
