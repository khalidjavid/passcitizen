# Notes for App Review (Apple) and Play review

Paste the text below into App Store Connect > App Review Information > Notes, and Play Console >
App content > App access ("All functionality is available without special access").

---

PassCitizen is a study app for the UK "Life in the UK" citizenship and settlement test. It is an
independent app and is not affiliated with the Home Office; the home screen and listing say so.

No login is required. All features can be used without an account. Sign-in (Settings > Account) is
optional and uses a one-time code sent by email, so there is no demo account to provide. Account
deletion is in Settings > Account > Delete my account.

How to review the main features:
1. Home > Start practice: answer a question, tap Check answer.
2. Tap "Explain in <language>" (change the language in Settings). The first time, the app explains
   that the question, chosen answer and language are sent to our AI provider, Anthropic, and asks
   for consent. Choosing "No thanks" keeps the rest of the app working. AI answers are labelled
   "AI-generated. May contain mistakes." and have a Report button.
3. Home > Take a mock test: the timed 24-question format of the real test.
4. Home > Unlock: a one-off non-consumable in-app purchase (Full access, £9.99) with Restore purchases.

The AI tutor only answers questions about the test content; the questions themselves are fixed and
come from the app, not from the user.

---

## Before you submit, check that

- [ ] Live keys are set (AI, payments, accounts), so nothing is in demo mode in the review build.
- [ ] The in-app purchase is "Ready to Submit" and attached to this version.
- [ ] Privacy policy and support URLs open.
- [ ] The privacy label / Data safety answers match `store/privacy-answers.md`.
