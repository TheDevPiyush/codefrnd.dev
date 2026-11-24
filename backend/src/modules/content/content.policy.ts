import { ErrorCode, type Permission } from "@codefrnd/shared";
import { actorCan, type Actor } from "../../lib/actor";
import { AppError } from "../../lib/errors";

// Who may do what to a piece of content, on top of the route's own permission. The same rules
// apply to staff and API keys; only their permissions differ.

interface ContentState {
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  deletedAt: Date | null;
}

function assertCan(actor: Actor, permission: Permission, message: string) {
  if (!actorCan(actor, permission)) throw new AppError(ErrorCode.Forbidden, message);
}

function assertNotDeleted(content: ContentState) {
  if (content.deletedAt) {
    throw new AppError(ErrorCode.Conflict, "This content is deleted. Restore it first.");
  }
}

/** Drafts need content:draft. A change to live or archived content goes live, so it needs content:publish. */
export function assertCanEdit(actor: Actor, content: ContentState) {
  assertNotDeleted(content);
  if (content.status !== "DRAFT") {
    assertCan(
      actor,
      "content:publish",
      "This content is published or archived. Editing it needs the content:publish permission.",
    );
  }
}

export function assertCanChangeStatus(
  actor: Actor,
  content: ContentState & { validation: "PENDING" | "PASSED" | "FAILED" },
  to: ContentState["status"],
) {
  assertCan(actor, "content:publish", "Changing status needs the content:publish permission.");
  assertNotDeleted(content);
  if (to === "PUBLISHED" && content.validation !== "PASSED") {
    throw new AppError(
      ErrorCode.Conflict,
      "It can be published once validation passes: every reference solution must pass every test.",
    );
  }
}
