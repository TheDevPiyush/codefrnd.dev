"use client";

import type { ContentAuthor, ContentStatus, ValidationStatus } from "@codefrnd/shared";
import { RobotIcon } from "@phosphor-icons/react";
import { TONE_SOFT, type Tone } from "@/components/practice/verdict";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";

const STATUSES: Record<ContentStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "warning" },
  published: { label: "Published", tone: "success" },
  archived: { label: "Archived", tone: "muted" },
};

const VALIDATIONS: Record<ValidationStatus, { label: string; tone: Tone }> = {
  pending: { label: "Validating", tone: "muted" },
  passed: { label: "Valid", tone: "success" },
  failed: { label: "Failing", tone: "destructive" },
};

export function StatusBadge({ status, deleted }: { status: ContentStatus; deleted: boolean }) {
  const { label, tone } = deleted
    ? { label: "In trash", tone: "destructive" as const }
    : STATUSES[status];
  return <Badge className={TONE_SOFT[tone]}>{label}</Badge>;
}

export function ValidationBadge({ validation }: { validation: ValidationStatus }) {
  const { label, tone } = VALIDATIONS[validation];
  return (
    <Badge className={TONE_SOFT[tone]}>
      {validation === "pending" && <Spinner className="size-3" />}
      {label}
    </Badge>
  );
}

/** Who wrote a piece of content, or a revision of it: a staff member or an integration. */
export function AuthorLabel({ author }: { author: ContentAuthor | null }) {
  if (!author) return <span>–</span>;
  return author.kind === "integration" ? (
    <span className="inline-flex items-center gap-1.5">
      <RobotIcon className="size-4 shrink-0" />
      {author.name}
    </span>
  ) : (
    <span>@{author.username}</span>
  );
}
