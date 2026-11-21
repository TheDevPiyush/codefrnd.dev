import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccountRequest } from "@/components/delete-account-request";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { mailto, site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Account support",
  description: `Get help with your ${site.name} account: sign-in issues, username changes, data export and account deletion.`,
  path: "/account-support",
});

export default function AccountSupportPage() {
  return (
    <ProsePage
      title="Account support"
      intro={
        <>
          Need help with signing in, your username or your data? Email us at{" "}
          <a
            href={mailto(`${site.name} support`)}
            className="text-foreground underline underline-offset-4"
          >
            {site.supportEmail}
          </a>{" "}
          and we&apos;ll get back to you, usually within a couple of working days.
        </>
      }
    >
      <h2 id="contact">Contacting support</h2>
      <p>
        To help us find your account quickly, please email us from the address you sign in with and
        include:
      </p>
      <ul>
        <li>Your username (shown in the account menu, top right).</li>
        <li>What you were trying to do and what happened instead.</li>
        <li>A screenshot, if something looks wrong.</li>
      </ul>

      <h2 id="signing-in">Trouble signing in</h2>
      <h3>The email code didn&apos;t arrive</h3>
      <ul>
        <li>Check your spam or promotions folder for an email from {site.name}.</li>
        <li>
          Wait a minute before asking for a new code. You can request one code per minute, and only
          the newest code works.
        </li>
        <li>Make sure the email address is spelled correctly.</li>
      </ul>
      <h3>GitHub sign-in isn&apos;t working</h3>
      <ul>
        <li>Make sure you&apos;re signed in to GitHub in the same browser.</li>
        <li>
          If you previously denied access, try again and approve {site.name} on GitHub&apos;s
          authorization screen.
        </li>
        <li>
          Signed up with email before? Use the same email method again; email and GitHub sign-ins
          with the same address may be treated as separate accounts.
        </li>
      </ul>

      <h2 id="account-changes">Changing your username or email</h2>
      <p>
        Self-service settings are coming soon. Until then, email{" "}
        <a href={mailto("Change my account details")}>{site.supportEmail}</a> from your current
        sign-in address with the change you&apos;d like, and we&apos;ll update it for you.
      </p>

      <h2 id="your-data">Getting a copy of your data</h2>
      <p>
        You can ask for an export of your profile and projects at any time by emailing{" "}
        <a href={mailto("Export my CodeFrnd data")}>{site.supportEmail}</a>. See the{" "}
        <Link href="/privacy-policy">privacy policy</Link> for what we store.
      </p>

      <h2 id="delete-account">Delete your account</h2>
      <p>
        You can ask us to permanently delete your {site.name} account at any time.{" "}
        <strong>This cannot be undone.</strong> Deleting your account removes:
      </p>
      <ul>
        <li>Your sign-in identity (email and any linked GitHub login).</li>
        <li>Your profile: username, display name and profile picture.</li>
        <li>All of your projects, files and saved code.</li>
      </ul>
      <h3>How to request deletion</h3>
      <ol>
        <li>
          Send the request <strong>from the email address you sign in with</strong>, so we can
          confirm the account is yours. The button below pre-fills the email for you.
        </li>
        <li>We may reply to confirm before deleting anything.</li>
        <li>
          We delete the account and its data, then confirm by email. This normally happens within a
          few days and at most 30 days.
        </li>
      </ol>
      <div className="pt-2">
        <DeleteAccountRequest />
      </div>
      <p>
        Prefer to write it yourself? Email{" "}
        <a href={mailto("Delete my CodeFrnd account")}>{site.supportEmail}</a> with the subject
        &ldquo;Delete my CodeFrnd account&rdquo;. If you signed in with GitHub, you can also revoke{" "}
        {site.name}&apos;s access in your GitHub settings under Applications.
      </p>
    </ProsePage>
  );
}
