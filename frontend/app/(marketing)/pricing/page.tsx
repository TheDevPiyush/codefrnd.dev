import type { Metadata } from "next";
import Link from "next/link";
import { Pricing } from "@/components/billing/pricing";
import { QueryProvider } from "@/components/query-provider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageMetadata } from "@/lib/seo/metadata";
import { REFUND_WINDOW_HOURS } from "@codefrnd/shared";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Start free. Gold and Diamond unlock more courses, puzzles and drills, and Diamond gives you more room to run code. Pay once, no auto-renew.",
  path: "/pricing",
});

const FAQ = [
  {
    q: "Will I be charged again automatically?",
    a: "No. A pass is paid once and simply ends. Nothing renews, and there's nothing to cancel.",
  },
  {
    q: "What happens when my pass ends?",
    a: "You're back on Free. Your progress, solved problems, streak and projects all stay, and paid lessons open again the moment you buy another pass.",
  },
  {
    q: "I have Gold. Can I move up to Diamond?",
    a: "Yes. Diamond starts right away, and the Gold days you had left wait: they carry on after your Diamond time ends, so you don't lose them.",
  },
  {
    q: "Can I get a refund?",
    a: `Yes, within ${REFUND_WINDOW_HOURS} hours of paying, from Purchase history in the app. The full amount goes back to how you paid, usually within 5–7 working days.`,
  },
  {
    q: "What are lab limits?",
    a: "They're how much computing power your code gets on our servers: how long one run may take, how much memory it can use and how much computing time you have each day. A higher plan can raise them.",
  },
  {
    q: "How can I pay?",
    a: "UPI, debit and credit cards, net banking and wallets, through our secure payment partner. We never see your card or bank details.",
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10 sm:pb-20">
      <header className="mx-auto mb-8 max-w-3xl space-y-2 text-center">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Learn for free. Go further when you&apos;re ready.
        </h1>
        <p className="text-pretty text-muted-foreground sm:text-lg">
          Every plan is a pass you pay for once. No subscriptions, no auto-renew.
        </p>
      </header>

      <QueryProvider>
        <Pricing />
      </QueryProvider>

      <section aria-labelledby="pricing-faq" className="mx-auto mt-20 max-w-3xl space-y-6">
        <h2 id="pricing-faq" className="font-heading text-2xl font-bold tracking-tight">
          Questions
        </h2>
        <Accordion>
          {FAQ.map(({ q, a }) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left text-base">{q}</AccordionTrigger>
              <AccordionContent className="text-pretty text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="text-sm text-muted-foreground">
          The details are in our{" "}
          <Link href="/refund-policy" className="text-foreground underline underline-offset-4">
            refund policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="text-foreground underline underline-offset-4">
            terms
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
