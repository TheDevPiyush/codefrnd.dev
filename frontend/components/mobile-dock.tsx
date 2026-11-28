"use client";

import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface DockItem {
  label: string;
  icon: Icon;
  active?: boolean;
  /** A link; `fullLoad` makes it a plain <a> (pages with different isolation, see lib/billing.ts). */
  href?: string;
  fullLoad?: boolean;
  onClick?: () => void;
}

/**
 * The phone's bottom tab bar, like a mobile app's. Hidden from md up, where the sidebar or the
 * site header takes over. Leave room for it with `pb-dock` / `h-dock`, and float things above it
 * with `above-dock` (globals.css).
 */
export function MobileDock({ items, label }: { items: DockItem[]; label: string }) {
  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch px-1">
        {items.map((item) => (
          <li key={item.label} className="flex flex-1">
            <DockButton item={item} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DockButton({ item }: { item: DockItem }) {
  const { label, icon: ItemIcon, active = false, href, fullLoad, onClick } = item;
  const className =
    "group flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-[color,transform] active:scale-95";
  const body = (
    <>
      <span
        className={cn(
          "flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200",
          active
            ? "bg-primary/12 text-primary"
            : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        <ItemIcon weight={active ? "fill" : "regular"} className="size-5.5" />
      </span>
      <span className={active ? "text-foreground" : "text-muted-foreground"}>{label}</span>
    </>
  );
  const current = active ? ("page" as const) : undefined;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {body}
      </button>
    );
  }
  if (fullLoad || !href) {
    return (
      <a href={href} aria-current={current} className={className}>
        {body}
      </a>
    );
  }
  return (
    <Link href={href} aria-current={current} className={className}>
      {body}
    </Link>
  );
}
