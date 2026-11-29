"use client";

import { usePathname, useSearchParams, useRouter as useNextRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// The App Router has no "navigation started" event. A navigation starts either from a link click
// (caught below, on the document) or from code calling router.push/replace, which goes through the
// useRouter in this file. It ends when the pathname or search params change.

const starts = new Set<() => void>();

function startRouteProgress(href: string) {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (url.pathname === window.location.pathname && url.search === window.location.search) return;
  for (const start of starts) start();
}

/** next/navigation's useRouter, but push and replace also start the progress bar. */
export function useRouter() {
  const router = useNextRouter();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) => {
        startRouteProgress(href);
        router.push(href, options);
      },
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) => {
        startRouteProgress(href);
        router.replace(href, options);
      },
    }),
    [router],
  );
}

/** The href of a plain left click on a link that opens in this tab, if that's what this was. */
function clickedLink(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return null;
  }
  const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return null;
  return anchor.href;
}

/** A thin bar along the top of the window while a page is loading. Mount once, in the root layout. */
export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const finishRef = useRef<() => void>(() => {});

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    let trickle: ReturnType<typeof setInterval> | undefined;
    let running = false;
    const clear = () => {
      timers.forEach(clearTimeout);
      timers = [];
      clearInterval(trickle);
    };
    const finish = () => {
      if (!running) return;
      running = false;
      clear();
      setWidth(100);
      timers.push(setTimeout(() => setVisible(false), 200));
      timers.push(setTimeout(() => setWidth(0), 500));
    };
    const start = () => {
      clear();
      running = true;
      setVisible(true);
      setWidth(10);
      // Creep towards 90% without reaching it, so a slow page still looks alive.
      trickle = setInterval(() => setWidth((w) => w + (90 - w) * 0.08), 200);
      // A navigation that never lands (an error, a cancelled load) mustn't leave the bar up.
      timers.push(setTimeout(finish, 15_000));
    };
    const onClick = (event: MouseEvent) => {
      const href = clickedLink(event);
      if (href) startRouteProgress(href);
    };

    finishRef.current = finish;
    starts.add(start);
    document.addEventListener("click", onClick);
    return () => {
      starts.delete(start);
      document.removeEventListener("click", onClick);
      clear();
    };
  }, []);

  useEffect(() => finishRef.current(), [pathname, search]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[100] h-0.5 transition-opacity duration-300",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cn(
          "h-full bg-highlight shadow-[0_0_8px] shadow-highlight/60 ease-out motion-reduce:transition-none",
          width > 0 && "transition-[width] duration-200",
        )}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
