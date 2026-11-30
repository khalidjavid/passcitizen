# PassCitizen architecture

One codebase, three places it runs: **iPhone, Android and the web**, plus one server.

```
passcitizen/
├─ packages/core      Shared logic: exam engine, question packs, pack checker, AI-consent text.
│                     Plain TypeScript, no React, no browser or server code. Tested with `npm test`.
├─ apps/mobile        The app. Expo (React Native) + Expo Router.
│                     Builds the iOS app, the Android app AND the web app from the same screens.
└─ apps/web           Next.js on Vercel: marketing website (good for Google) + the API server
                      that all three platforms call (/api/tutor, /api/checkout, /api/account).
```

## Commands (run from the `passcitizen` folder)

| What | Command |
|---|---|
| Install everything | `npm install` |
| Run the core tests | `npm test` |
| Typecheck all three parts | `npm run typecheck` |
| Start the app (scan QR with Expo Go, or press `w` for web) | `npm run mobile` |
| Start the website + API | `npm run web` |
| Build the app for web | `npm run export:web -w @passcitizen/mobile` |
| Build the iOS / Android apps in the cloud | `cd apps/mobile` then `npx eas-cli@latest build --platform ios` (or `android`) |

## Rules that keep this working

1. **Logic goes in `packages/core`, screens go in `apps/mobile`, secrets stay in `apps/web`.**
   Anything both the app and the server need (scoring, pack data, consent text) lives in core.
2. **One React version across the repo.** The website pins the same `react` version as Expo.
   Duplicate React breaks the app at runtime. Check with `npm ls react` after any upgrade, and
   upgrade Expo with `npx expo install expo@<version> --fix`, then match `apps/web/package.json`.
3. **Add phone libraries with `npx expo install <name>`** (inside `apps/mobile`), never plain
   `npm install`, so versions match the Expo SDK.
4. **Never create or edit `apps/mobile/ios` or `apps/mobile/android` by hand.** They're generated.
   Native settings go in `apps/mobile/app.json`.
5. **The apps never call the AI provider directly.** They call our server (`/api/tutor`), which holds
   the API key, checks every field and (next step) rate-limits each user.
6. **One app with many country packs**, never a separate app per country (App Store rule 4.3).

## Store readiness (Apple App Store and Google Play)

Done in this codebase:
- [x] **AI consent before any data reaches the AI** (Apple 5.1.2(i), updated Nov 2025). Shared text in
      `packages/core/src/ai-consent.ts`. Shown before the first live tutor use. "No thanks" keeps the
      rest of the app working. Re-asked automatically when the text changes (`AI_CONSENT_VERSION`).
- [x] **AI can be switched off any time** in Settings.
- [x] **Only listed fields may leave the device for the AI** (`AI_ALLOWED_FIELDS`). The server rejects
      anything else, so names, emails and payment details can't be sent by mistake.
- [x] **"Delete my data"** in Settings.
- [x] **No official-affiliation claims.** The home screen says the app is independent of the Home Office.
- [x] **Real app functionality**, not a website in a wrapper (Apple 4.2): offline question packs,
      practice, spaced review, readiness score.
- [x] **Export-compliance flag** set in `app.json` (`ITSAppUsesNonExemptEncryption: false`).
- [x] **Every AI answer is labelled** "AI-generated. May contain mistakes." with a **Report** button
      (`/api/report`; Google Play's AI-content policy expects in-app reporting).

- [x] **In-app purchases use Apple / Google billing** through RevenueCat (`apps/mobile/src/lib/billing.native.ts`);
      Stripe is used only in the web build (`billing.ts`). The unlock screen has **Restore purchases**.
- [x] **Accounts with in-app account deletion** (Apple 5.1.1(v), Google Play): Settings > Account >
      Delete my account removes the sign-in and all server data (`/api/account/delete`). Sign-in is by
      emailed one-time code, so there are no passwords, and no social logins (which would make
      Sign in with Apple compulsory).
- [x] **App icon, Android adaptive + themed icons, splash screen, favicons**, all drawn by
      `apps/mobile/scripts/make-icons.mjs` (edit there and re-run; never edit the PNGs by hand).
- [x] **Apple privacy manifest** (`ios.privacyManifests` in `app.json`): no tracking, collected data
      types, and the required-reason APIs React Native uses.
- [x] **Privacy policy, terms, and account-deletion page** on the website (`/privacy`, `/terms`,
      `/delete-account`), linked from Settings and the unlock screen.
- [x] **Store kit** in `store/`: listing text (limits checked), privacy-label and Data-safety answers,
      reviewer notes, age-rating answers, Play icon and feature graphic.
- [x] **Build profiles** in `apps/mobile/eas.json` (development, preview, production).

Still to do before submitting:
- [ ] Replace `com.yourcompany.passcitizen` in `app.json` with your real company domain (reverse
      order, e.g. `uk.co.yourcompany.passcitizen`). It can't be changed after the first upload.
- [ ] Replace `passcitizen.app` in `apps/mobile/eas.json` with your real website address.
- [ ] Fill in `NEXT_PUBLIC_COMPANY_NAME`, `_COMPANY_ADDRESS` and `_CONTACT_EMAIL` (shown in the legal
      pages), and have the privacy policy and terms reviewed. They are careful drafts, not legal advice.
- [ ] Screenshots from a real build (sizes and suggested set in `store/README.md`).
- [ ] Payments go live (each step turns demo mode off for that platform):
      - Website: Stripe account, then `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and `ENTITLEMENT_SECRET`
        in `apps/web/.env.local`; Stripe webhook pointed at `/api/stripe-webhook`.
      - Phones: a one-time (non-consumable) product with id `uk_life_full` in App Store Connect and Google
        Play; in RevenueCat attach it to entitlement `uk-life-full`; put the public SDK keys in
        `EXPO_PUBLIC_REVENUECAT_IOS_KEY` / `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`. Real purchases need a
        development build (`eas build`), not Expo Go.
- [ ] Accounts go live (turns demo accounts off):
      1. Create a Supabase project (free tier is fine to start). Choose an EU (London) region.
      2. In the SQL editor, run `supabase/migrations/0001_accounts.sql`.
      3. Authentication > Email templates > "Magic Link": include `{{ .Token }}` so the email shows the
         6-digit code the app asks for. Set up custom SMTP (e.g. Resend) before launch; Supabase's
         built-in mailer is only for testing and sends very few emails per hour.
      4. Keys: `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` in `apps/mobile/.env`;
         `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (secret) in `apps/web/.env.local`.
      5. Turn on Cloudflare Turnstile (Authentication > Attack protection) against sign-up spam.
- [ ] Phone purchases on the web: add a RevenueCat webhook that writes to the `purchases` table, so a
      purchase made on an iPhone also unlocks the website. (Phone ↔ phone already works through
      RevenueCat once signed in; website → phones works through `/api/account/claim`.)
- [ ] Enter the answers from `store/privacy-answers.md`, `store/age-rating.md` and
      `store/review-notes.md` in App Store Connect and Play Console.
- [ ] Check every item against the live guidelines on the day of submission. They change.

Accounts to open now (they take time):
- Apple Developer Program as an **organisation** ($99/year; needs a D-U-N-S number, which can take 1–2 weeks).
- Google Play Console as an **organisation** ($25 once; avoids the 14-day closed test required of new personal accounts).

## Security (current and planned)

Current:
- Security headers on every website and API response (`apps/web/next.config.ts`): HSTS, no framing,
  no MIME sniffing, strict referrer, camera/mic/location blocked.
- `/api/tutor` caps body size, accepts only known fields, type-checks each one, and looks up question
  text on the server by id (the client can't inject its own text into the AI prompt).
- `/api/tutor` answers English questions from the built-in explanation (no AI cost), limits each client
  to 6 requests a minute and 60 a day, and stops AI calls after `TUTOR_DAILY_CAP` per day. If the AI
  declines or errors, the app still gets the built-in explanation. With no `ANTHROPIC_API_KEY` set,
  the tutor runs in **demo mode** (`packages/core/src/demo-tutor.ts`): the correct answer and the
  built-in explanation, introduced in the learner's language and labelled "Demo answer". No AI, no cost. These limits are in
  memory (per server instance) until Upstash replaces them.
- The tutor uses Claude (`claude-opus-5-5`, low effort) with Anthropic's server-side fallback turned on,
  so a declined answer is retried on a fallback model before we show the built-in explanation.
- Every question pack is checked automatically (`validatePack`) so broken content can't ship.

- **Payments.** Free tier = every 4th question (30 of 118, all topics) and one mock test; a one-off
  £9.99 purchase unlocks everything (`packages/core/src/access.ts`). Website card payments happen on
  Stripe Checkout, so card details never touch our server. After payment the app asks
  `/api/checkout/verify`, which checks with Stripe itself (editing the URL can't fake a purchase) and
  returns an HMAC-signed receipt. The Stripe return link only goes to trusted origins (no open redirect).
  `/api/stripe-webhook` accepts only events with a valid Stripe signature.
  **Demo mode:** with no Stripe / RevenueCat keys, "Unlock" unlocks without charging and says so.
  Set the keys before launch, or everyone gets full access for free.
  The purchase record survives "Delete my data" (it is a receipt, not learning data).

- **Accounts.** Supabase Auth with emailed one-time codes. The app holds only the public anon key;
  row-level security (`supabase/migrations/0001_accounts.sql`) lets each learner read and write only
  their own progress, and only read (never write) their own purchases. Purchases are recorded by our
  server alone, after checking the signed receipt (`/api/account/claim`); one Stripe payment can be
  linked to one account only. The service role key lives only on the server (`lib/supabase-admin.ts`).
  All queries go through the Supabase query builder (no SQL strings), which blocks SQL injection.
  Progress sync merges the two copies question by question (`packages/core/src/sync.ts`), so nothing
  is lost when two devices were used offline; data read back is shape-checked before use.
  **Demo mode:** with no Supabase keys, sign-in works on the device only (code 123456) and says so.

Planned:
- Per-user rate limits (Upstash) on the tutor and forms; Cloudflare Turnstile on sign-up.
- Monthly AI spend cap; Stripe and RevenueCat webhooks accepted only with valid signatures.
- Sentry error tracking and uptime monitoring.

Known item: `npm audit` reports 3 moderate warnings in Expo's build tooling (`minimatch` via
`@expo/fingerprint`). They don't ship in the app. The suggested `--force` fix would downgrade Expo
to SDK 52, so leave it until Expo releases an update.
