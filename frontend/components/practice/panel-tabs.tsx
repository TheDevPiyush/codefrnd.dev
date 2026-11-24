"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Underlined tabs for a panel's 40px header bar. Panels stay mounted; this only picks one. */
export function PanelTabs<T extends string>({
  value,
  onChange,
  tabs,
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  tabs: { value: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex h-10 items-stretch gap-5", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative flex items-center gap-1.5 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-foreground after:transition-opacity",
            value === tab.value
              ? "text-foreground after:opacity-100"
              : "text-muted-foreground after:opacity-0 hover:text-foreground",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
