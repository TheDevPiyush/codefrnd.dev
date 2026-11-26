import { REFUND_WINDOW_HOURS } from "@codefrnd/shared";
import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Refund and cancellation policy",
  description: `How refunds work for ${site.name} passes: a full refund within ${REFUND_WINDOW_HOURS} hours of paying, straight from the app.`,
  path: "/refund-policy",
});

const UPDATED = "November 26, 2026";

export default function RefundPolicyPage() {
  return (
    <ProsePage
      title="Refund and cancellation policy"
      updated={UPDATED}
      intro={`${site.name}'s paid plans are passes you buy once. They never renew, so there's nothing to cancel, and you can get your money back within ${REFUND_WINDOW_HOURS} hours if a pass isn't for you.`}
    >
      <h2 id="passes">How passes work</h2>
      <ul>
        <li>A pass gives you a plan (Gold or Diamond) for a set number of days, paid once.</li>
        <li>
          Passes never renew on their own and we never charge you again. When a pass ends, you go
          back to the Free plan and keep all your progress.
        </li>
        <li>
          Buying another pass adds its days. If you move up to a higher plan, the days left on your
          lower plan wait and continue once the higher plan ends.
        </li>
      </ul>

      <h2 id="refunds">Refunds</h2>
      <p>
        You can get a full refund of a pass within <strong>{REFUND_WINDOW_HOURS} hours</strong> of
        paying for it, for any reason.
      </p>
      <ol>
        <li>
          Open <strong>Plan &amp; purchases</strong> from your account menu in the app.
        </li>
        <li>
          Choose <strong>Request refund</strong> next to the pass and confirm.
        </li>
      </ol>
      <p>
        The refund starts straight away. The full amount goes back to the account or card you paid
        with, usually within 5–7 working days, depending on your bank. You keep the plan until the
        refund is complete; after that, the pass&apos;s days are removed from your plan.
      </p>

      <h2 id="after-48-hours">After {REFUND_WINDOW_HOURS} hours</h2>
      <p>
        After {REFUND_WINDOW_HOURS} hours a pass can&apos;t be refunded from the app. If you were
        charged twice, charged in error, or couldn&apos;t use what you paid for because of a problem
        on our side, write to <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> with
        your payment ID (shown in Plan &amp; purchases) and we&apos;ll put it right.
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
