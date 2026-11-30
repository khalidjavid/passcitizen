# Store listing text

Copy these into App Store Connect and Google Play Console. Character limits are checked by
`node store/check-listing.mjs`. Don't use "official", "Home Office" or "gov" anywhere in a listing:
Apple and Google both reject apps that look like a government service.

## App Store (Apple)

**Name** (30 max)
PassCitizen: Life in UK Test

**Subtitle** (30 max)
Practice in your own language

**Category**: Education (secondary: Reference)

**Keywords** (100 max, commas, no spaces; words in the name are already searched)
citizenship,british,uk,exam,mock,questions,ilr,settlement,urdu,hindi,arabic,bengali,punjabi,study

**Promotional text** (170 max, can be changed without a new review)
Practise for the Life in the UK test in English, then understand every answer in Urdu, Hindi, Arabic, Bengali, Punjabi and more.

**Description** (4000 max)
The Life in the UK test is in English. PassCitizen helps you understand every answer in the language you think in.

PRACTISE LIKE THE REAL TEST
• Original questions based on the Life in the UK handbook, covering all five chapters
• Timed mock tests with the real format: 24 questions, 45 minutes, pass mark 18
• Spaced review brings back the questions you got wrong, until you know them

UNDERSTAND IN YOUR LANGUAGE
• Explanations in Urdu, Hindi, Bengali, Punjabi, Arabic, Malayalam, Nepali, Tagalog, Romanian and Cantonese
• Key English words from the test stay in English, so you recognise them on the day
• Tap "Explain in Urdu" (or your language) on any question for a clear explanation

KNOW WHEN YOU'RE READY
• A readiness score shows how close you are to passing
• Your mock test scores count towards it, so you know when to book

FREE TO START
• Try free questions from every topic and a full mock test
• Unlock everything with one payment. No subscription.

PRIVATE BY DESIGN
• No account needed. Sign in only if you want to save progress across devices
• No ads and no tracking
• The AI tutor only runs if you agree, and you can switch it off any time

PassCitizen is an independent study app. It is not affiliated with, or endorsed by, the Home Office or any official test provider. AI explanations can contain mistakes; always check with the official handbook.

**Support URL**: https://<your domain>/
**Privacy policy URL**: https://<your domain>/privacy
**Copyright**: 2026 <company name>

**In-app purchase** (Non-Consumable)
- Product ID: `uk_life_full`
- Reference name: Life in the UK full access
- Display name (30 max): Full access
- Description (45 max): All questions and unlimited mock tests
- Price: £9.99 (Tier to match)

## Google Play

**App name** (30 max)
PassCitizen: Life in UK Test

**Short description** (80 max)
Life in the UK test practice, explained in Urdu, Hindi, Arabic and more

**Full description** (4000 max): use the App Store description above.

**Category**: Education. **Tags**: Exam prep, Language learning.
**Contains ads**: No.
**In-app products**: one-time product `uk_life_full`, £9.99.
**Graphics**: `store/graphics/play-icon-512.png` (icon), `store/graphics/play-feature-1024x500.png` (feature graphic).
**Account deletion URL** (Data safety): https://<your domain>/delete-account
