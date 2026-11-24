import { can, type IntegrationScope, type Permission } from "@codefrnd/shared";
import type { SessionProfile } from "../modules/me/me.service";

/** Who is calling the content API: a signed-in staff member or an API key. */
export type Actor =
  | { kind: "user"; profile: SessionProfile }
  | { kind: "integration"; id: string; name: string; scopes: IntegrationScope[] };

export function actorCan(actor: Actor, permission: Permission): boolean {
  return actor.kind === "user"
    ? can(actor.profile.role, permission)
    : (actor.scopes as readonly Permission[]).includes(permission);
}

/** The audit and revision columns that record who made a change. */
export function actorColumns(actor: Actor) {
  return actor.kind === "user" ? { actorId: actor.profile.id } : { integrationId: actor.id };
}
