import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund and cancellation policy",
  description: `How refunds work for ${site.name} cohorts: a full refund any time before your cohort starts, straight from the app.`,
  path: "/refund-policy",
});

const UPDATED = "November 29, 2026";

export default function RefundPolicyPage() {
  return (
    <ProsePage
      title="Refund and cancellation policy"
      updated={UPDATED}
      intro={`${site.name}'s paid offering is live cohorts. You pay a cohort's fee once, it never renews, and you can get all of it back any time before the cohort starts.`}
    >
      <h2 id="cohorts">How cohorts work</h2>
      <ul>
        <li>
          You apply for a cohort, we review your application, and then you pay the cohort&apos;s fee
          once. Nothing renews and we never charge you again.
        </li>
        <li>
          Paying gives you a seat in the cohort&apos;s live classes, and its track&apos;s premium
          courses, puzzles and drills, until the cohort ends and for a set number of days after,
          shown on the cohort page.
        </li>
        <li>When your access ends you keep all your progress, and everything free stays open.</li>
      </ul>

      <h2 id="refunds">Refunds before the cohort starts</h2>
      <p>
        You can get a full refund of a cohort&apos;s fee, for any reason, until the date and time
        the cohort starts.
      </p>
      <ol>
        <li>
          Open <strong>Access &amp; purchases</strong> from your account menu in the app.
        </li>
        <li>
          Choose <strong>Request refund</strong> next to the cohort and confirm.
        </li>
      </ol>
      <p>
        The refund starts straight away. The full amount goes back to the account or card you paid
        with, usually within 5–7 working days, depending on your bank. Once it&apos;s complete, your
        seat is given up along with the cohort&apos;s access.
      </p>

      <h2 id="after-the-start">After the cohort starts</h2>
      <p>
        Once a cohort has started, its fee can&apos;t be refunded from the app. If you were charged
        twice, charged in error, or couldn&apos;t take part because of a problem on our side, write
        to <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> with your payment ID
        (shown in Access &amp; purchases) and we&apos;ll put it right.
      </p>

      <h2 id="payments">Payments</h2>
      <p>
        Payments are processed by our secure payment partner. {site.name} never sees or stores your
        card or bank details. You get a receipt by email for every payment.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        Questions about a payment or a refund:{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </ProsePage>
  );
}
