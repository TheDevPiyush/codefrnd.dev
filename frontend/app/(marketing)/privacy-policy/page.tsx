import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description: `How ${site.name} collects, uses and protects your information, and the choices you have.`,
  path: "/privacy-policy",
});

const UPDATED = "November 28, 2026";

export default function PrivacyPolicyPage() {
  return (
    <ProsePage
      title="Privacy policy"
      updated={UPDATED}
      intro={`This policy explains what information ${site.name} collects when you use it, why, and the choices you have. We keep it short and collect only what we need to run the service.`}
    >
      <h2 id="information-we-collect">Information we collect</h2>
      <h3>Account information</h3>
      <p>When you sign in, we receive:</p>
      <ul>
        <li>
          <strong>Email sign-in:</strong> your email address.
        </li>
        <li>
          <strong>GitHub sign-in:</strong> your email address and the public profile details GitHub
          shares (your GitHub username, name and profile picture URL). We never see your GitHub
          password.
        </li>
        <li>
          <strong>Your profile:</strong> the username and optional display name you choose.
        </li>
      </ul>

      <h3>Your content</h3>
      <p>
        The code, files and projects you create are stored so you can come back to them. When you
        run code, it is sent to our isolated execution sandbox, which runs it and returns the
        output.
      </p>

      <h3>Technical information</h3>
      <p>
        Like most websites, our servers and our authentication provider record basic technical
        details such as IP address, browser type, timestamps and error logs. We use these to keep
        the service secure, prevent abuse and fix problems.
      </p>

      <h2 id="cookies">Cookies and local storage</h2>
      <p>We only use what is needed for the site to work. We do not use advertising cookies.</p>
      <ul>
        <li>
          <strong>Sign-in cookies</strong> keep you signed in, plus a short-lived cookie (10
          minutes) that remembers which page to return you to after signing in.
        </li>
        <li>
          <strong>Local storage</strong> remembers preferences such as light or dark theme on your
          device.
        </li>
        <li>
          <strong>Page analytics:</strong> we count which pages are visited, along with the
          referring site, country and device type, using Vercel Web Analytics. It sets no cookies
          and doesn&apos;t identify you or follow you across sites.
        </li>
      </ul>

      <h2 id="how-we-use">How we use your information</h2>
      <ul>
        <li>To create and secure your account and sign you in.</li>
        <li>To store your projects and run your code.</li>
        <li>To show your username and profile picture inside {site.name}.</li>
        <li>
          To respond to support requests and send essential service emails (like sign-in codes).
        </li>
        <li>To keep the service safe, prevent abuse, and understand and fix errors.</li>
      </ul>
      <p>
        We <strong>do not sell</strong> your personal information and we do not use it for
        advertising.
      </p>

      <h2 id="sharing">Who we share it with</h2>
      <p>
        We share information only with service providers that help us run {site.name}, and only as
        needed for that purpose:
      </p>
      <ul>
        <li>Our cloud infrastructure providers, for sign-in, data storage and running code.</li>
        <li>
          Our payment partner, when you buy a pass. It handles your card or bank details, which we
          never see or store.
        </li>
        <li>
          <strong>GitHub</strong>, if you choose to sign in with GitHub.
        </li>
        <li>
          Our hosting and email delivery providers, to serve the site and send sign-in emails.
        </li>
      </ul>
      <p>
        We may also disclose information if required by law, or to protect the rights, safety and
        security of our users and the service.
      </p>

      <h2 id="retention">How long we keep it</h2>
      <p>
        We keep your account and content for as long as your account is active. When you delete your
        account, your profile, projects and files are deleted. Limited logs and backups may persist
        for a short period before they are overwritten.
      </p>

      <h2 id="security">Security</h2>
      <p>
        Data is encrypted in transit (HTTPS), access to our database is restricted to our backend,
        and code you run executes in an isolated sandbox. No system is perfectly secure, but we work
        to protect your information and fix issues quickly.
      </p>

      <h2 id="your-choices">Your rights and choices</h2>
      <p>
        You can ask us to access, correct, export or delete your personal information at any time.
        See <Link href="/account-support">account support</Link>, or go straight to{" "}
        <Link href="/account-support#delete-account">deleting your account</Link>. If you signed in
        with GitHub, you can also revoke {site.name}&apos;s access from your GitHub settings under
        Applications.
      </p>

      <h2 id="children">Children</h2>
      <p>
        {site.name} is built for learners, including students. If you are below the age at which you
        can consent to data processing in your country, please use {site.name} with permission from
        a parent, guardian or teacher.
      </p>

      <h2 id="changes">Changes to this policy</h2>
      <p>
        We may update this policy as {site.name} grows. We will change the date at the top of the
        page, and for significant changes we will let signed-in users know.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        Questions about privacy? Email{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </ProsePage>
  );
}
