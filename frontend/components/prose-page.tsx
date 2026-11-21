import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Long-form text pages (privacy policy, support). Styles plain HTML children with theme tokens,
 * so content can be written as simple <h2>/<p>/<ul> without per-element classes.
 */
export function ProsePage({
  title,
  intro,
  updated,
  children,
}: {
  title: string;
  intro?: ReactNode;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <header className="mb-12 space-y-4 border-b pb-10 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-2">
        <h1 className="font-heading text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        {intro && <p className="text-lg text-pretty text-muted-foreground">{intro}</p>}
        {updated && <p className="text-sm text-muted-foreground">Last updated: {updated}</p>}
      </header>
      <div className={proseClass}>{children}</div>
    </article>
  );
}

export const proseClass = cn(
  "space-y-5 text-pretty text-muted-foreground",
  "[&_h2]:scroll-mt-24 [&_h2]:pt-6 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground",
  "[&_h3]:pt-2 [&_h3]:font-heading [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5",
  "[&_strong]:font-semibold [&_strong]:text-foreground",
  "[&_a:not([data-slot=button])]:text-foreground [&_a:not([data-slot=button])]:underline [&_a:not([data-slot=button])]:underline-offset-4 [&_a:not([data-slot=button]):hover]:text-primary",
);
