/**
 * Adds the sample practice problems, validates them and publishes them. Safe to run again: each
 * problem is upserted by its slug. Needs the API and a lab worker running, since validation
 * results come back through the API.
 *   bun run seed:problems <admin-username>
 */
import { can, ProblemInputSchema } from "@codefrnd/shared";
import { prisma } from "../src/lib/prisma";
import { redis } from "../src/lib/redis";
import {
  getProblem,
  setProblemStatus,
  upsertProblem,
} from "../src/modules/content/content.service";
import { closeLab } from "../src/modules/lab/lab.service";
import { loadProfile } from "../src/modules/me/me.service";
import { SAMPLE_PROBLEMS } from "./sample-problems";

const VALIDATION_TIMEOUT_MS = 120_000;

const [username] = process.argv.slice(2);
const owner = username
  ? await prisma.profile.findUnique({ where: { username: username.toLowerCase() } })
  : null;
const profile = owner ? await loadProfile(owner.id) : null;
if (!profile || !can(profile.role, "content:publish")) {
  console.error("Usage: bun run seed:problems <username of a MOD or ADMIN>");
  process.exit(1);
}
const actor = { kind: "user", profile } as const;

let failed = 0;
for (const { slug, ...sample } of SAMPLE_PROBLEMS) {
  const { problem } = await upsertProblem(actor, slug, ProblemInputSchema.parse(sample));
  let current = problem;
  const deadline = Date.now() + VALIDATION_TIMEOUT_MS;
  while (current.validation === "pending" && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    current = await getProblem({ id: problem.id });
  }

  if (current.validation !== "passed") {
    failed++;
    console.error(`✗ ${slug}: validation ${current.validation}`);
    console.error(JSON.stringify(current.validationReport, null, 2));
    continue;
  }
  if (current.status !== "published") await setProblemStatus(actor, problem.id, "published");
  console.log(`✓ ${slug} (${current.input.languages.map((l) => l.language).join(", ")})`);
}

await closeLab();
await Promise.allSettled([prisma.$disconnect(), redis.quit()]);
process.exit(failed ? 1 : 0);
