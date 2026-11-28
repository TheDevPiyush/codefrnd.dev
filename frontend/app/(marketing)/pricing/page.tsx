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

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Start free. Join a live cohort, Zero to Syntax or Syntax to Server, to learn with a mentor and unlock its premium content. Paid once, no auto-renew.",
  path: "/pricing",
});

const FAQ = [
  {
    q: "What do I get with a cohort?",
    a: "Live classes with Piyush on video call, the track's premium courses, puzzles and drills, and more room to run code. Syntax to Server includes everything in Zero to Syntax.",
  },
  {
    q: "How do I join?",
    a: "Apply from your dashboard. We read every application and get in touch, and once it's reviewed you pay the cohort's fee from the same page. Your seat is confirmed straight away.",
  },
  {
    q: "Will I be charged again automatically?",
    a: "No. A cohort's fee is paid once. Nothing renews, and there's nothing to cancel.",
  },
  {
    q: "How long do I keep the premium content?",
    a: "Until the cohort ends, and for a number of days after, so you can finish what you started. Your progress always stays, and everything free stays open.",
  },
  {
    q: "Can I get a refund?",
    a: "Yes, a full refund any time before the cohort starts, from Access & purchases in the app. The money goes back to how you paid, usually within 5–7 working days.",
  },
  {
    q: "What are lab limits?",
    a: "They're how much computing power your code gets on our servers: how long one run may take, how much memory it can use and how much computing time you have each day. A cohort raises them.",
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
          Learn for free. Learn live when you&apos;re ready.
        </h1>
        <p className="text-pretty text-muted-foreground sm:text-lg">
          Everything here is free to start. The paid part is a live cohort, paid once: no
          subscriptions, no auto-renew.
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
