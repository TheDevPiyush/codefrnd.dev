/**
 * Grant a role from the command line (e.g. the first admin):
 *   bun run admin:set-role <username> ADMIN
 */
import { ROLES, type Role } from "@codefrnd/shared";
import { invalidate } from "../src/lib/cache";
import { prisma } from "../src/lib/prisma";
import { redis } from "../src/lib/redis";
import { profileCacheKey } from "../src/modules/me/me.service";

const [username, role] = process.argv.slice(2);
if (!username || !ROLES.includes(role as Role)) {
  console.error(`Usage: bun run admin:set-role <username> <${ROLES.join("|")}>`);
  process.exit(1);
}

const existing = await prisma.profile.findUnique({ where: { username: username.toLowerCase() } });
if (!existing) {
  console.error(`No user @${username}. They need to sign in and pick a username first.`);
  process.exit(1);
}
const profile = await prisma.profile.update({
  where: { id: existing.id },
  data: { role: role as Role },
});
await invalidate(profileCacheKey(profile.id));
console.log(`@${profile.username} is now ${profile.role}`);
await Promise.allSettled([prisma.$disconnect(), redis.quit()]);
