import type { ApplicationStatus } from "@codefrnd/shared";
import type { Email } from "../../lib/email";

export interface EmailFacts {
  to: string;
  /** The learner's cohort page. */
  dashboardUrl: string;
  name: string;
  cohort: string;
  track: string;
  pricePaise: number;
  startsAt: Date | null;
  timing: string;
}

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const when = (startsAt: Date | null) =>
  startsAt
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(startsAt) + " IST"
    : "Dates will be shared soon";

const rupees = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const MESSAGES: Partial<
  Record<ApplicationStatus | "refunded", (f: EmailFacts) => { subject: string; lines: string[] }>
> = {
  applied: (f) => ({
    subject: `We got your application for ${f.cohort}`,
    lines: [
      `Thanks for applying to ${f.cohort} (${f.track}).`,
      "We read every application ourselves and will get in touch with you soon, usually within a couple of days.",
    ],
  }),
  payment_pending: (f) => ({
    subject: `You're in for ${f.cohort}: one step left`,
    lines: [
      `Good news: your application for ${f.cohort} has been reviewed, and there's a seat for you.`,
      `To confirm it, pay the cohort fee of ${rupees(f.pricePaise)} from your dashboard. You can get a full refund yourself until the cohort starts.`,
    ],
  }),
  enrolled: (f) => ({
    subject: `You're enrolled in ${f.cohort}`,
    lines: [
      `Your payment went through and you're enrolled in ${f.cohort}. Welcome!`,
      `It starts: ${when(f.startsAt)}.${f.timing ? ` Classes: ${f.timing}.` : ""}`,
      `The ${f.track} lessons, puzzles and drills are open for you now, and the class link is on your dashboard.`,
    ],
  }),
  rejected: (f) => ({
    subject: `About your application for ${f.cohort}`,
    lines: [
      `Thank you for applying to ${f.cohort}. We can't offer you a seat in this batch.`,
      "This isn't the end: the free courses, puzzles and drills are all still yours, and you're welcome to apply for the next batch.",
    ],
  }),
  refunded: (f) => ({
    subject: `Your refund for ${f.cohort}`,
    lines: [
      `Your refund for ${f.cohort} is done. The money usually reaches your account within 5 to 7 working days.`,
      "You're always welcome back for a later batch.",
    ],
  }),
};

/** The email a learner gets when their application moves, if that move has one. */
export function cohortEmail(kind: ApplicationStatus | "refunded", facts: EmailFacts): Email | null {
  const message = MESSAGES[kind]?.(facts);
  if (!message) return null;
  const link = facts.dashboardUrl;
  const greeting = `Hi ${facts.name.split(" ")[0] ?? facts.name},`;
  const signOff = "Piyush, CodeFrnd";
  return {
    to: facts.to,
    subject: message.subject,
    text: [greeting, ...message.lines, `Your dashboard: ${link}`, signOff].join("\n\n"),
    html: [
      `<p>${escape(greeting)}</p>`,
      ...message.lines.map((line) => `<p>${escape(line)}</p>`),
      `<p><a href="${link}">Open your cohort dashboard</a></p>`,
      `<p>${escape(signOff)}</p>`,
    ].join("\n"),
  };
}
