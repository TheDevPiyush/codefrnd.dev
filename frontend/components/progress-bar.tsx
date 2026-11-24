import { cn } from "@/lib/utils";

/** A thin bar that fills up to `value` of `max`, easing to each new value. */
export function ProgressBar({
  value,
  max,
  className,
  fillClassName = "bg-highlight",
}: {
  value: number;
  max: number;
  className?: string;
  fillClassName?: string;
}) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          fillClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
