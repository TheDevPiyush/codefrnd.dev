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

// The app's tokens as hex: email clients don't understand oklch() or CSS variables.
const COLOR = {
  primary: "#c70036",
  ink: "#090b0c",
  text: "#2b3437",
  muted: "#67787c",
  border: "#e3e7e8",
  page: "#f1f3f3",
  panel: "#f7f9f9",
};

const TONES = {
  brand: { fg: "#c70036", bg: "#fff1f2" },
  success: { fg: "#007a52", bg: "#e6f6f0" },
  neutral: { fg: "#4f5d61", bg: "#eef1f1" },
};

interface Message {
  subject: string;
  status: { label: string; tone: keyof typeof TONES };
  heading: string;
  lines: string[];
  details: [label: string, value: string][];
  action: string;
}

const MESSAGES: Partial<Record<ApplicationStatus | "refunded", (f: EmailFacts) => Message>> = {
  applied: (f) => ({
    subject: `We got your application for ${f.cohort}`,
    status: { label: "Application received", tone: "neutral" },
    heading: "Thanks for applying",
    lines: [
      `Your application for ${f.cohort} is with us.`,
      "We read every application ourselves and will get back to you soon, usually within a couple of days.",
    ],
    details: [
      ["Cohort", f.cohort],
      ["Track", f.track],
      ["Starts", when(f.startsAt)],
    ],
    action: "See your application",
  }),
  payment_pending: (f) => ({
    subject: `You're in for ${f.cohort}: one step left`,
    status: { label: "Seat offered", tone: "brand" },
    heading: "There's a seat for you",
    lines: [
      `Good news: we've reviewed your application for ${f.cohort}, and there's a seat for you.`,
      `To confirm it, pay the cohort fee of ${rupees(f.pricePaise)} from your dashboard. You can get a full refund yourself until the cohort starts.`,
    ],
    details: [
      ["Cohort", f.cohort],
      ["Starts", when(f.startsAt)],
      ["Cohort fee", rupees(f.pricePaise)],
    ],
    action: "Confirm your seat",
  }),
  enrolled: (f) => ({
    subject: `You're enrolled in ${f.cohort}`,
    status: { label: "Enrolled", tone: "success" },
    heading: "Welcome to the cohort",
    lines: [
      `Your payment went through and you're enrolled in ${f.cohort}.`,
      `The ${f.track} lessons, puzzles and drills are open for you now, and the class link is on your dashboard.`,
    ],
    details: [
      ["Cohort", f.cohort],
      ["Starts", when(f.startsAt)],
      ...(f.timing ? [["Classes", f.timing] as [string, string]] : []),
    ],
    action: "Go to your cohort",
  }),
  rejected: (f) => ({
    subject: `About your application for ${f.cohort}`,
    status: { label: "Application update", tone: "neutral" },
    heading: "Not this batch",
    lines: [
      `Thank you for applying to ${f.cohort}. We can't offer you a seat in this batch.`,
      "This isn't the end: the free courses, puzzles and drills are all still yours, and you're welcome to apply for the next batch.",
    ],
    details: [],
    action: "Keep learning",
  }),
  refunded: (f) => ({
    subject: `Your refund for ${f.cohort}`,
    status: { label: "Refund done", tone: "neutral" },
    heading: "Your refund is on its way",
    lines: [
      `We've refunded your fee for ${f.cohort}. It usually reaches your account within 5 to 7 working days.`,
      "You're always welcome back for a later batch.",
    ],
    details: [
      ["Cohort", f.cohort],
      ["Refund", rupees(f.pricePaise)],
    ],
    action: "Open your dashboard",
  }),
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function renderHtml(message: Message, greeting: string, link: string) {
  const site = new URL(link).origin;
  const tone = TONES[message.status.tone];
  const details = message.details
    .map(
      ([label, value], i) => `
        <tr>
          <td style="padding:12px 16px;${i ? `border-top:1px solid ${COLOR.border};` : ""}font-size:13px;color:${COLOR.muted};white-space:nowrap;">${escape(label)}</td>
          <td style="padding:12px 16px;${i ? `border-top:1px solid ${COLOR.border};` : ""}font-size:14px;font-weight:600;color:${COLOR.ink};text-align:right;">${escape(value)}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escape(message.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${COLOR.page};font-family:${FONT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(message.lines[0] ?? "")}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLOR.page};">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${COLOR.border};border-radius:20px;overflow:hidden;">
        <tr>
          <td style="background:${COLOR.ink};padding:20px 28px;border-bottom:4px solid ${COLOR.primary};">
            <a href="${escape(site)}" style="text-decoration:none;">
              <img src="${escape(`${site}/logo-mark.png`)}" width="36" height="36" alt="" style="display:inline-block;vertical-align:middle;border:0;border-radius:8px;">
              <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-size:20px;font-weight:700;letter-spacing:-0.3px;color:#ffffff;">CodeFrnd</span>
            </a>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 28px 8px;">
            <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${tone.bg};color:${tone.fg};font-size:12px;font-weight:600;letter-spacing:0.2px;">${escape(message.status.label)}</span>
            <h1 style="margin:16px 0 0;font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.4px;color:${COLOR.ink};">${escape(message.heading)}</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 0;font-size:15px;line-height:1.65;color:${COLOR.text};">
            <p style="margin:0 0 14px;">${escape(greeting)}</p>
            ${message.lines.map((line) => `<p style="margin:0 0 14px;">${escape(line)}</p>`).join("\n            ")}
          </td>
        </tr>${
          details
            ? `
        <tr>
          <td style="padding:6px 28px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLOR.panel};border:1px solid ${COLOR.border};border-radius:14px;">${details}
            </table>
          </td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding:28px 28px 8px;">
            <a href="${escape(link)}" style="display:inline-block;padding:13px 26px;border-radius:12px;background:${COLOR.primary};color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">${escape(message.action)} &rarr;</a>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 28px 32px;font-size:15px;line-height:1.6;color:${COLOR.text};">
            Cheers,<br><strong style="color:${COLOR.ink};">Piyush</strong>, CodeFrnd
          </td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
        <tr>
          <td style="padding:20px 28px 0;font-size:12px;line-height:1.6;color:${COLOR.muted};text-align:center;">
            You're getting this because you applied to a cohort on
            <a href="${escape(site)}" style="color:${COLOR.muted};text-decoration:underline;">CodeFrnd</a>.<br>
            Questions? Write to
            <a href="mailto:support@codefrnd.dev" style="color:${COLOR.muted};text-decoration:underline;">support@codefrnd.dev</a>.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

/** The email a learner gets when their application moves, if that move has one. */
export function cohortEmail(kind: ApplicationStatus | "refunded", facts: EmailFacts): Email | null {
  const message = MESSAGES[kind]?.(facts);
  if (!message) return null;
  const link = facts.dashboardUrl;
  const greeting = `Hi ${facts.name.split(" ")[0] ?? facts.name},`;
  return {
    to: facts.to,
    subject: message.subject,
    text: [
      greeting,
      ...message.lines,
      message.details.map(([label, value]) => `${label}: ${value}`).join("\n"),
      `${message.action}: ${link}`,
      "Cheers,\nPiyush, CodeFrnd",
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: renderHtml(message, greeting, link),
  };
}
