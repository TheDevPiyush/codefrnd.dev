"use client";

import type { ProblemView } from "@codefrnd/shared";
import { LightbulbIcon } from "@phosphor-icons/react";
import { Markdown } from "@/components/markdown";
import { OutputBlock } from "@/components/practice/output-block";
import { DIFFICULTIES, KIND_LABELS, TONE_SOFT } from "@/components/practice/verdict";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

export function ProblemStatement({ problem }: { problem: ProblemView }) {
  const difficulty = DIFFICULTIES[problem.difficulty];

  return (
    <article className="space-y-8 p-5 sm:p-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{KIND_LABELS[problem.kind]}</Badge>
          <Badge className={TONE_SOFT[difficulty.tone]}>{difficulty.label}</Badge>
          {problem.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">{problem.title}</h1>
      </header>

      <Markdown>{problem.statement}</Markdown>

      <section className="space-y-5">
        <h2 className="font-heading text-lg font-semibold">Examples</h2>
        {problem.samples.map((sample, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border bg-muted/50 p-4 [&_[data-slot=output]]:bg-background"
          >
            <p className="text-sm font-medium">Example {i + 1}</p>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <OutputBlock label="Input" text={sample.input} />
              <OutputBlock label="Output" text={sample.expected} compare={problem.compare} />
            </div>
            {sample.explanation && (
              <p className="text-sm text-muted-foreground">{sample.explanation}</p>
            )}
          </div>
        ))}
      </section>

      {problem.hints.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg font-semibold">Hints</h2>
          <Accordion className="overflow-hidden rounded-2xl border">
            {problem.hints.map((hint, i) => (
              <AccordionItem key={i} value={i}>
                <AccordionTrigger>
                  <span className="flex items-center gap-2">
                    <LightbulbIcon className="size-4 text-highlight" />
                    Hint {i + 1}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <Markdown className="text-muted-foreground">{hint}</Markdown>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
    </article>
  );
}
