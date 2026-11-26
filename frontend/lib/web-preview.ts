import { transform, type Transform } from "sucrase";

/**
 * Builds a web project into one HTML document for the preview iframe. The iframe is sandboxed
 * without allow-same-origin, so learners' code runs on an opaque origin and can't touch the app's
 * session; everything it needs is therefore inlined:
 * - index.html's local stylesheets and scripts are inlined in place;
 * - JS/JSX/TS/TSX modules are compiled with sucrase and served as data: URLs through an import map,
 *   with imports between project files rewritten to "@project/<path>";
 * - npm packages come from esm.sh at the versions in package.json, each marking the others as
 *   external so they share one copy (one React).
 */

export interface PreviewFile {
  path: string;
  content: string;
}

export type PreviewBuild = { html: string } | { error: string };

/** Messages the preview posts to the IDE. */
export type PreviewMessage = {
  codefrnd: "preview";
  type: "console";
  level: "log" | "info" | "warn" | "error" | "debug";
  args: unknown[];
};

const PROJECT = "@project/";
const MODULE_EXTENSIONS = [".js", ".jsx", ".ts", ".tsx", ".mjs"];
const RESOLVE_EXTENSIONS = ["", ...MODULE_EXTENSIONS, ".json", ".css"];
const ESM_SH = "https://esm.sh/";
// `from "x"`, `import "x"` and `import("x")`.
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"'\n]+)\2/g;

// Runs first in the preview: forwards console output and uncaught errors to the IDE, and gives
// the page an in-memory localStorage, which an opaque origin doesn't have.
const BRIDGE = `(() => {
  const send = (level, args) => {
    const safe = args.map((arg) => { try { structuredClone(arg); return arg; } catch { return String(arg); } });
    parent.postMessage({ codefrnd: "preview", type: "console", level, args: safe }, "*");
  };
  for (const level of ["log", "info", "warn", "error", "debug"]) {
    const original = console[level].bind(console);
    console[level] = (...args) => { original(...args); send(level, args); };
  }
  addEventListener("error", (event) => {
    if (event.target && event.target !== window) {
      send("error", ["Couldn't load " + (event.target.src || event.target.href || "a resource")]);
    } else {
      send("error", [event.error instanceof Error ? "Uncaught " + event.error.name + ": " + event.error.message : event.message]);
    }
  }, true);
  addEventListener("unhandledrejection", (event) => send("error", ["Uncaught (in promise)", event.reason]));
  const memoryStorage = () => {
    const items = new Map();
    return {
      get length() { return items.size; },
      key: (i) => [...items.keys()][i] ?? null,
      getItem: (key) => (items.has(String(key)) ? items.get(String(key)) : null),
      setItem: (key, value) => void items.set(String(key), String(value)),
      removeItem: (key) => void items.delete(String(key)),
      clear: () => items.clear(),
    };
  };
  for (const name of ["localStorage", "sessionStorage"]) {
    try { window[name]; } catch { Object.defineProperty(window, name, { value: memoryStorage(), configurable: true }); }
  }
})();`;

function normalize(path: string) {
  const parts: string[] = [];
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

const dirname = (path: string) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "");
const isLocal = (url: string) => !/^([a-z]+:)?\/\//i.test(url) && !url.startsWith("data:");
const dataUrl = (code: string) => `data:text/javascript;charset=utf-8,${encodeURIComponent(code)}`;
const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

export function buildPreview(projectFiles: PreviewFile[]): PreviewBuild {
  const files = new Map(projectFiles.map((file) => [normalize(file.path), file.content]));
  const page = files.get("index.html");
  if (page === undefined) return { error: "Add an index.html: it's the page the preview opens." };

  let dependencies: Record<string, string> = {};
  if (files.has("package.json")) {
    try {
      dependencies = JSON.parse(files.get("package.json")!).dependencies ?? {};
    } catch {
      return { error: "package.json isn't valid JSON." };
    }
  }

  const imports: Record<string, string> = {};
  const packages = new Set(Object.keys(dependencies));
  const errors: string[] = [];

  function resolveLocal(from: string, specifier: string) {
    const base = normalize(specifier.startsWith("/") ? specifier : `${dirname(from)}/${specifier}`);
    return RESOLVE_EXTENSIONS.map((ext) => base + ext)
      .concat(MODULE_EXTENSIONS.map((ext) => `${base}/index${ext}`))
      .find((candidate) => files.has(candidate));
  }

  function rewriteImports(code: string, from: string) {
    return code.replace(SPECIFIER, (match, keyword: string, quote: string, specifier: string) => {
      if (/^(https?:|data:)/.test(specifier)) return match;
      if (!specifier.startsWith(".") && !specifier.startsWith("/")) {
        packages.add(packageName(specifier));
        imports[specifier] ??= "";
        return match;
      }
      const path = resolveLocal(from, specifier);
      if (!path) {
        errors.push(`Can't find "${specifier}" imported from ${from || "index.html"}.`);
        return match;
      }
      addModule(path);
      return `${keyword}${quote}${PROJECT}${path}${quote}`;
    });
  }

  function addModule(path: string) {
    const key = PROJECT + path;
    if (key in imports) return;
    imports[key] = "";
    const source = files.get(path)!;
    if (path.endsWith(".css")) {
      imports[key] = dataUrl(
        `const style = document.createElement("style");\nstyle.dataset.file = ${JSON.stringify(path)};\nstyle.textContent = ${JSON.stringify(source)};\ndocument.head.append(style);`,
      );
      return;
    }
    if (path.endsWith(".json")) {
      imports[key] = dataUrl(`export default ${source};`);
      return;
    }
    const transforms: Transform[] = path.endsWith(".tsx")
      ? ["typescript", "jsx"]
      : path.endsWith(".ts")
        ? ["typescript"]
        : ["jsx"];
    try {
      const { code } = transform(source, {
        transforms,
        jsxRuntime: "automatic",
        production: true,
        filePath: path,
      });
      if (/\bjsx\b|_jsx/.test(code)) {
        packages.add("react");
        imports["react/jsx-runtime"] ??= "";
      }
      imports[key] = dataUrl(`${rewriteImports(code, path)}\n//# sourceURL=${path}`);
    } catch (err) {
      errors.push(
        `${path}: ${err instanceof Error ? err.message.replace(/^Error transforming \S+: /, "") : err}`,
      );
    }
  }

  const document = new DOMParser().parseFromString(page, "text/html");
  const body = document.body;

  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]')) {
    const href = link.getAttribute("href")!;
    if (!isLocal(href)) continue;
    const css = files.get(normalize(href));
    if (css === undefined) {
      errors.push(`index.html links "${href}", which doesn't exist.`);
      continue;
    }
    const style = document.createElement("style");
    style.dataset.file = normalize(href);
    style.textContent = css;
    link.replaceWith(style);
  }

  for (const script of document.querySelectorAll<HTMLScriptElement>("script")) {
    const isModule = script.type === "module";
    const src = script.getAttribute("src");
    if (src && !isLocal(src)) continue;
    const inline = document.createElement("script");
    if (isModule) {
      inline.type = "module";
      inline.textContent = src
        ? rewriteImports(`import "${src.startsWith("/") ? "" : "./"}${src}";`, "index.html")
        : rewriteImports(script.textContent ?? "", "index.html");
      script.replaceWith(inline);
      continue;
    }
    if (!src) continue;
    const code = files.get(normalize(src));
    if (code === undefined) {
      errors.push(`index.html loads "${src}", which doesn't exist.`);
      continue;
    }
    inline.textContent = code;
    // Inlined scripts run immediately, so a deferred one moves to the end of the page instead.
    if (script.defer) {
      script.remove();
      body.append(inline);
    } else {
      script.replaceWith(inline);
    }
  }

  if (errors.length) return { error: errors.join("\n") };

  const external = [...packages];
  for (const specifier of Object.keys(imports)) {
    if (specifier.startsWith(PROJECT)) continue;
    const name = packageName(specifier);
    const version = dependencies[name];
    const others = external.filter((other) => other !== name);
    imports[specifier] =
      `${ESM_SH}${name}${version ? `@${version}` : ""}${specifier.slice(name.length)}` +
      `?dev${others.length ? `&external=${others.join(",")}` : ""}`;
  }
  // Packages only other packages import (react for react-dom) still need an entry.
  for (const name of external) {
    if (imports[name]) continue;
    const version = dependencies[name];
    const others = external.filter((other) => other !== name);
    imports[name] =
      `${ESM_SH}${name}${version ? `@${version}` : ""}?dev${others.length ? `&external=${others.join(",")}` : ""}`;
  }

  const importMap = document.createElement("script");
  importMap.type = "importmap";
  importMap.textContent = JSON.stringify({ imports });
  const bridge = document.createElement("script");
  bridge.textContent = BRIDGE;
  document.head.prepend(bridge, importMap);

  return { html: `<!doctype html>\n${document.documentElement.outerHTML}` };
}
