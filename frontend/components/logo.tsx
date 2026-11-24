import Image from "next/image";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The brand mark (public/logo-mark.png, cut from CodeFrndLogo.png) with the product name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo-mark.png"
        alt=""
        width={64}
        height={64}
        className="size-8 shrink-0 rounded-lg"
      />
      <span className="truncate font-heading text-lg font-bold tracking-tight">{site.name}</span>
    </span>
  );
}
