import {
  BROWSER_LANGUAGES,
  BrowserRuntimeUnavailable,
  startBrowserRun,
} from "@/lib/runners/browser";
import { startServerRun } from "@/lib/runners/server";
import type { StartRun } from "@/lib/runners/types";

// After a browser runtime fails to load once, the rest of the session runs on the server.
let browserUnavailable = false;

/**
 * Starts an interactive run in the browser when the language and the browser allow it, and on
 * the lab otherwise. Live input needs a SharedArrayBuffer, so the page must be cross-origin
 * isolated (Chrome and Firefox; Safari stays on the server).
 */
export const startRun: StartRun = (request, handlers, signal) => {
  const inBrowser =
    !browserUnavailable &&
    BROWSER_LANGUAGES.includes(request.language) &&
    typeof WebAssembly === "object" &&
    globalThis.crossOriginIsolated === true;
  if (!inBrowser) return startServerRun(request, handlers, signal);

  let current = startBrowserRun(request, handlers, signal);
  const result = current.result.catch((err: unknown) => {
    if (!(err instanceof BrowserRuntimeUnavailable) || signal.aborted) throw err;
    browserUnavailable = true;
    handlers.onNotice?.(
      "Couldn't load it in your browser. Running on the server instead.",
      "warning",
    );
    current = startServerRun(request, handlers, signal);
    return current.result;
  });

  return {
    get location() {
      return current.location;
    },
    result,
    sendInput: (line) => current.sendInput(line),
    endInput: () => current.endInput(),
    stop: () => current.stop(),
  };
};
