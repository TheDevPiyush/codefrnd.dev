import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of service",
  description: `The terms for using ${site.name}: your account, your code, paid cohorts and fair use of the code runner.`,
  path: "/terms",
});

const UPDATED = "November 29, 2026";

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms of service"
      updated={UPDATED}
      intro={`These terms cover your use of ${site.name}. By creating an account or joining a cohort, you agree to them.`}
    >
      <h2 id="account">Your account</h2>
      <ul>
        <li>Keep your sign-in secure. You&apos;re responsible for what happens on your account.</li>
        <li>One person per account. Don&apos;t share an account or a cohort seat with others.</li>
        <li>
          You can delete your account at any time; see{" "}
          <Link href="/account-support">account support</Link>.
        </li>
      </ul>

      <h2 id="your-code">Your code</h2>
      <p>
        The code and projects you write are yours. We store them to run the service and don&apos;t
        claim any rights to them.
      </p>

      <h2 id="fair-use">Fair use of the code runner</h2>
      <p>
        Code you run on our servers is limited by your access&apos;s lab limits. Don&apos;t use{" "}
        {site.name} to mine cryptocurrency, attack other systems, send spam, get around limits or
        anything unlawful. We may stop runs or suspend accounts that do.
      </p>

      <h2 id="cohorts">Paid cohorts</h2>
      <ul>
        <li>
          Zero to Syntax and Syntax to Server are live cohorts. You apply, and once your application
          is reviewed you pay the cohort&apos;s fee once, in Indian rupees. It never renews.
        </li>
        <li>
          A cohort&apos;s fee gives you its live classes and its track&apos;s premium content until
          the cohort ends and for a set number of days after, as shown on the{" "}
          <a href="/cohorts">cohorts page</a>. Class dates can move; we&apos;ll tell you by email if
          they do. We may add, change or retire courses and problems over time.
        </li>
        <li>
          Refunds follow our <Link href="/refund-policy">refund and cancellation policy</Link>.
        </li>
      </ul>

      <h2 id="availability">Availability</h2>
      <p>
        We work to keep {site.name} running smoothly, but it&apos;s provided as is, and parts of it
        can be unavailable at times, for example during maintenance.
      </p>

      <h2 id="changes">Changes to these terms</h2>
      <p>
        If we change these terms in a way that matters, we&apos;ll update the date above and let you
        know in the app.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
      </p>
    </ProsePage>
  );
}
