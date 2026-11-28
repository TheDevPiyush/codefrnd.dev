import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { env } from "../env";
import { logger } from "./logger";

export interface Email {
  to: string;
  subject: string;
  text: string;
  html: string;
}

const EMAIL_QUEUE = "email";
const connect = () => new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });

let queue: Queue<Email> | undefined;

/**
 * Sends an email in the background, retrying for a while if Resend is down. Never throws: an
 * email that can't be queued is logged, and whatever triggered it still succeeds.
 */
export async function queueEmail(email: Email) {
  if (!env.RESEND_API_KEY) {
    logger.info({ subject: email.subject }, "email skipped: RESEND_API_KEY isn't set");
    return;
  }
  try {
    queue ??= new Queue<Email>(EMAIL_QUEUE, { connection: connect() });
    await queue.add("send", email, {
      attempts: 5,
      backoff: { type: "exponential", delay: 30_000 },
      removeOnComplete: true,
      removeOnFail: 100,
    });
  } catch (err) {
    logger.error({ err, subject: email.subject }, "couldn't queue an email");
  }
}

async function send(email: Email) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...email, from: env.EMAIL_FROM, to: [email.to] }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok)
    throw new Error(`Resend answered ${res.status}: ${await res.text().catch(() => "")}`);
}

export function startEmailWorker() {
  const worker = new Worker<Email>(EMAIL_QUEUE, (job) => send(job.data), {
    connection: connect(),
  });
  worker.on("failed", (job, err) => {
    logger.error({ err, subject: job?.data.subject }, "email failed");
  });
  return { close: () => Promise.all([worker.close(), queue?.close()]) };
}
