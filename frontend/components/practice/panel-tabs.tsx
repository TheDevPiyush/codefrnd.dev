"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/**
 * A segmented tab switcher (shadcn Tabs on Base UI) with a pill that slides to the chosen tab.
 * `className` styles the bar around it (borders, padding); panels stay mounted, this only picks
 * one. `sm` fits a 40px panel header; `fill` stretches the tabs across the bar.
 */
export function PanelTabs<T extends string>({
  value,
  onChange,
  tabs,
  className,
  size = "default",
  fill = false,
}: {
  value: T;
  onChange: (value: T) => void;
  tabs: { value: T; label: ReactNode }[];
  className?: string;
  size?: "default" | "sm";
  fill?: boolean;
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className={cn("flex-row items-center gap-0", size === "default" && "py-2", className)}
    >
      <TabsList
        className={cn(
          "relative isolate",
          // Base UI marks orientation as data-orientation, which the generated
          // group-data-horizontal heights don't match, so the height is set here.
          size === "sm" ? "h-8" : "h-10",
          fill && "w-full",
        )}
      >
        <TabsPrimitive.Indicator className="absolute top-(--active-tab-top) left-(--active-tab-left) -z-10 h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-primary shadow-sm shadow-primary/30 transition-[left,width] duration-300 ease-out motion-reduce:transition-none" />
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className={cn(
              "bg-transparent! after:hidden data-active:text-primary-foreground data-active:hover:text-primary-foreground dark:data-active:border-transparent dark:data-active:text-primary-foreground",
              size === "sm" ? "px-2.5 text-xs" : "px-4",
              !fill && "flex-none",
            )}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
