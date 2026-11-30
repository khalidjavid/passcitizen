# Store kit

Everything needed to list PassCitizen on the App Store and Google Play.

| File | What it's for |
|---|---|
| `listing.md` | Name, subtitle, keywords, descriptions, in-app product. Check limits: `node store/check-listing.mjs` |
| `privacy-answers.md` | App Store privacy label and Play Data safety answers |
| `review-notes.md` | Text for the reviewers, plus a pre-submit checklist |
| `age-rating.md` | Answers for both age-rating questionnaires |
| `graphics/` | Play icon (512) and feature graphic (1024×500). Regenerate with `node scripts/make-icons.mjs` in `apps/mobile` |

## Screenshots (still to make, from a real build)

Take them from a development build on a simulator or phone once live keys are set, so no "demo"
labels appear. Sizes:

- Apple: iPhone 6.9" (1320 × 2868), and iPad 13" (2064 × 2752) because the app supports iPad.
  To skip iPad, set `"supportsTablet": false` in `apps/mobile/app.json` before the first submission.
- Google: at least 2 phone screenshots (1080 × 1920 or larger, 9:16).

Suggested set, with a short caption on each:
1. Practice question: "Practise with the real test format"
2. Explanation in Urdu: "Understand every answer in your language"
3. Mock test intro: "Timed mock tests: 24 questions, 45 minutes"
4. Readiness score on Home: "Know when you're ready to book"
5. Language picker: "11 languages"

Captions and screenshots must show only what the app really does (Apple 2.3).
