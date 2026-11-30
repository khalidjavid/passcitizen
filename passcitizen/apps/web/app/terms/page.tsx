// Terms of use. DRAFT written for a UK business: have it reviewed before launch.
import type { Metadata } from "next";
import { SITE } from "../../lib/site.ts";
import { h2, LegalPage } from "../legal.tsx";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms of use">
      <p>
        These terms apply when you use the PassCitizen app or website, provided by {SITE.company}, {SITE.address}. By
        using PassCitizen you agree to them. Contact: {SITE.email}.
      </p>

      <h2 style={h2}>An independent study aid</h2>
      <p>
        PassCitizen is <strong>not affiliated with, endorsed by or connected to the Home Office</strong> or any official
        test provider. The practice questions are our own, written from the official handbook. We can&apos;t promise that
        you will pass the test, or that the real test will contain the same questions.
      </p>

      <h2 style={h2}>AI explanations</h2>
      <p>
        The AI tutor produces answers automatically, and they <strong>may contain mistakes</strong>. Always check against
        the official handbook. Please use the Report button if an answer is wrong. Don&apos;t use the tutor for anything
        other than preparing for the test, and don&apos;t type personal information into it.
      </p>

      <h2 style={h2}>Free and paid features</h2>
      <p>
        Part of PassCitizen is free. Full access is a one-off payment, shown in the app before you buy. It is not a
        subscription. On iPhone and Android, purchases and refunds are handled by Apple or Google under their terms. For
        website purchases, contact us about refunds. Nothing in these terms affects your legal rights as a consumer.
      </p>

      <h2 style={h2}>Your account</h2>
      <p>
        An account is optional. Keep access to your email account secure, because sign-in codes are sent there. You can
        delete your account at any time in the app. We may suspend accounts that are used to abuse the service, for
        example by trying to get around usage limits.
      </p>

      <h2 style={h2}>Our content</h2>
      <p>
        The questions, explanations, app and website belong to us. You may use them for your own study, but not copy,
        resell or republish them.
      </p>

      <h2 style={h2}>Liability</h2>
      <p>
        We provide PassCitizen with reasonable care and skill. We are not responsible for losses that we could not
        reasonably foresee, or for decisions you make about booking or taking the test. Nothing in these terms limits
        liability that cannot be limited by law.
      </p>

      <h2 style={h2}>Changes and law</h2>
      <p>
        We may update these terms. We will change the date at the top when we do. These terms are governed by the law of
        England and Wales. If you live elsewhere in the UK, you can also bring a claim in your local courts.
      </p>
    </LegalPage>
  );
}
