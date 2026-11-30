// Business details shown on the website and in the legal pages.
// Set these in apps/web/.env.local (and in Vercel) before launch. Until then the pages show
// a bracketed placeholder so a missing detail is obvious.
export const SITE = {
  company: process.env.NEXT_PUBLIC_COMPANY_NAME || "[company name]",
  address: process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "[registered address]",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "[contact email]",
  updated: "30 November 2026",
};
