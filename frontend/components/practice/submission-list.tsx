import { LANGUAGES, type SubmissionSummary } from "@codefrnd/shared";
import { LanguageIcon } from "@/components/language-icon";
import { TONE_FILL, TONE_TEXT, VERDICTS } from "@/components/practice/verdict";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SubmissionList({ submissions }: { submissions: SubmissionSummary[] }) {
  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-heading font-semibold">No submissions yet</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Press Submit to check your code against every test, including the hidden ones.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y">
      {submissions.map((submission) => {
        const verdict = VERDICTS[submission.verdict];
        return (
          <li
            key={submission.id}
            className="flex items-center gap-3 px-5 py-3 motion-safe:animate-in motion-safe:fade-in"
          >
            <span className={cn("size-2 shrink-0 rounded-full", TONE_FILL[verdict.tone])} />
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm font-medium", TONE_TEXT[verdict.tone])}>{verdict.label}</p>
              <p className="text-xs text-muted-foreground">{timeAgo(submission.createdAt)}</p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <LanguageIcon language={submission.language} className="size-3.5" />
              {LANGUAGES[submission.language].label}
            </span>
            <span className="w-24 text-right text-xs text-muted-foreground tabular-nums">
              {submission.passed}/{submission.total} · {submission.timeMs} ms
            </span>
          </li>
        );
      })}
    </ul>
  );
}
