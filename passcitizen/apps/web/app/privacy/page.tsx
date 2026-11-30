// Privacy policy. Linked from the app (Settings), the unlock screen, and both store listings.
// It must match what the app really does: if you add a data flow, update this page AND the
// App Store privacy label / Play Data Safety answers (store/privacy-answers.md).
// DRAFT written for a UK business: have it reviewed before launch.
import type { Metadata } from "next";
import { SITE } from "../../lib/site.ts";
import { h2, LegalPage } from "../legal.tsx";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        PassCitizen helps you prepare for the Life in the UK test. This policy explains what information the app and
        website use, why, and the choices you have. In short: <strong>you can use the app without an account, we don't
        show ads, we don't track you across other apps or websites, and we never sell your data.</strong>
      </p>
      <p>
        PassCitizen is run by {SITE.company}, {SITE.address} (&ldquo;we&rdquo;). We are the data controller for the
        information described here. Contact us at {SITE.email}.
      </p>

      <h2 style={h2}>Information kept only on your device</h2>
      <p>
        Your practice progress, mock test scores, chosen language and your AI tutor choice are stored on your phone or in
        your browser. If you don't create an account, this never leaves your device. &ldquo;Delete my data&rdquo; in
        Settings removes it.
      </p>

      <h2 style={h2}>If you create an account (optional)</h2>
      <p>
        We store your <strong>email address</strong> (to send you a sign-in code), your <strong>practice progress</strong>{" "}
        and a record of <strong>what you have bought</strong>, so they are available on all your devices. We use this only
        to run the app. You can delete your account at any time in Settings &gt; Account &gt; Delete my account. This
        removes your account and everything stored with it straight away.
      </p>

      <h2 style={h2}>The AI tutor (only if you agree)</h2>
      <p>
        The app asks before the AI tutor is used for the first time, and you can turn it off at any time in Settings. When
        you ask for an explanation, our server sends the AI provider <strong>which practice question it is, the answer you
        chose, your chosen language, and any follow-up question you type</strong>. It never sends your name, email or
        payment details. The AI provider is Anthropic (Claude). Under its commercial terms, Anthropic does not use this
        information to train its models. Please don't type personal information into follow-up questions.
      </p>
      <p>
        If you press <strong>Report</strong> on an AI answer, we receive the question, language, reason and the answer
        text so we can review it.
      </p>

      <h2 style={h2}>Payments</h2>
      <p>
        On iPhone and Android you pay through Apple or Google, and we receive a confirmation of the purchase through our
        payments service, RevenueCat. On the website you pay through Stripe. We never see or store your card details.
      </p>

      <h2 style={h2}>Technical information</h2>
      <p>
        To keep the service safe, our servers briefly use your IP address to limit how many requests can be made (to stop
        abuse) and keep short-lived error logs. We don't use advertising identifiers, analytics trackers or cookies for
        advertising.
      </p>

      <h2 style={h2}>Who processes data for us</h2>
      <ul>
        <li>Anthropic: AI tutor answers</li>
        <li>Supabase: accounts and saved progress (EU/UK hosting)</li>
        <li>Stripe: website payments</li>
        <li>RevenueCat, Apple and Google: in-app purchases</li>
        <li>Vercel: website and server hosting</li>
      </ul>
      <p>
        Some of these companies are based in the United States. Where data leaves the UK, it is protected by the UK
        International Data Transfer Addendum or the UK–US data bridge.
      </p>

      <h2 style={h2}>Legal basis and how long we keep it</h2>
      <p>
        We use account and purchase data to provide the service you asked for (contract). We use the AI tutor only with
        your consent, which you can withdraw in Settings. We keep account data until you delete your account. We keep
        purchase records as long as the law requires for tax and accounting. Reports and error logs are deleted within 90
        days.
      </p>

      <h2 style={h2}>Your rights</h2>
      <p>
        Under UK data protection law you can ask to access, correct, delete or receive a copy of your data, and object to
        or restrict how we use it. Email {SITE.email}. If you are unhappy with our answer, you can complain to the
        Information Commissioner&apos;s Office (ico.org.uk).
      </p>

      <h2 style={h2}>Children</h2>
      <p>
        PassCitizen is made for adults preparing for the Life in the UK test. It is not aimed at children under 13, and we
        don&apos;t knowingly collect their data.
      </p>

      <h2 style={h2}>Changes</h2>
      <p>
        If we change how the AI tutor uses your information, the app will ask for your agreement again. We will update the
        date at the top of this page whenever this policy changes.
      </p>
    </LegalPage>
  );
}
