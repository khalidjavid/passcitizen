# Privacy answers for the stores

These must match what the app really does, the privacy policy (`apps/web/app/privacy/page.tsx`)
and the iOS privacy manifest (`apps/mobile/app.json` > `ios.privacyManifests`). If you add a data flow
(analytics, crash reporting, a new AI field), update all four.

## Apple: App Privacy ("nutrition label")

**Do you or your third-party partners collect data from this app?** Yes.
**Is data used for tracking?** No (no ads, no data brokers, no cross-app tracking).

| Data type | Collected | Linked to user | Tracking | Purpose |
|---|---|---|---|---|
| Contact Info > Email Address | Yes (only with an account) | Yes | No | App Functionality |
| Identifiers > User ID | Yes (account id, also used by RevenueCat) | Yes | No | App Functionality |
| Purchases > Purchase History | Yes | Yes | No | App Functionality |
| Usage Data > Product Interaction (practice progress, synced) | Yes (only with an account) | Yes | No | App Functionality |
| User Content > Other User Content (AI tutor requests) | Yes (only with AI consent) | No | No | App Functionality |

Not collected: name, phone, location, contacts, health, financial info (card details stay with
Apple / Google / Stripe), photos, audio, browsing history, diagnostics, advertising data.

## Google Play: Data safety

- **Does your app collect or share any of the required user data types?** Yes.
- **Is all user data encrypted in transit?** Yes (HTTPS only).
- **Do you provide a way for users to request that their data is deleted?** Yes: in the app
  (Settings > Account > Delete my account) and at `https://<your domain>/delete-account`.

| Category > type | Collected | Shared | Optional | Purposes |
|---|---|---|---|---|
| Personal info > Email address | Yes | No | Yes (account is optional) | App functionality, Account management |
| Personal info > User IDs | Yes | No | Yes | App functionality, Account management |
| Financial info > Purchase history | Yes | No | No | App functionality |
| App activity > App interactions | Yes | No | Yes | App functionality |
| App activity > Other user-generated content | Yes | No | Yes | App functionality |

"Shared" = No because Anthropic, Supabase, Stripe and RevenueCat process data **on our behalf**
(service providers), which Google does not count as sharing.

## AI disclosure (Apple 5.1.2(i), Google AI-generated content policy)

- The app names the AI provider (Anthropic) and lists exactly what is sent, and asks before first
  use (`packages/core/src/ai-consent.ts`).
- Every AI answer is labelled and has a Report button.
- The AI can be switched off in Settings; the rest of the app keeps working.
