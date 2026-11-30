// Google Play requires a web page where people can ask for their account to be deleted
// without reinstalling the app. Put this URL in Play Console > Data safety.
import type { Metadata } from "next";
import { SITE } from "../../lib/site.ts";
import { h2, LegalPage } from "../legal.tsx";

export const dynamic = "force-static";
export const metadata: Metadata = { title: "Delete your account", alternates: { canonical: "/delete-account" } };

export default function DeleteAccount() {
  return (
    <LegalPage title="Delete your PassCitizen account">
      <h2 style={h2}>In the app (instant)</h2>
      <ol>
        <li>Open PassCitizen and go to <strong>Settings</strong>.</li>
        <li>Tap <strong>Account</strong>, then <strong>Delete my account</strong>, and confirm.</li>
      </ol>
      <p>Your account is deleted straight away, with your email address, saved progress and purchase records.</p>

      <h2 style={h2}>Without the app</h2>
      <p>
        Email {SITE.email} from the address you sign in with and ask us to delete your account. We will do it within 30
        days and confirm by email.
      </p>

      <h2 style={h2}>What happens to purchases</h2>
      <p>
        Purchases made through the App Store or Google Play stay with your Apple ID or Google account. You can restore them
        if you use PassCitizen again. Deleting your account does not cancel or refund a purchase. We may keep basic payment
        records where tax law requires it.
      </p>
    </LegalPage>
  );
}
