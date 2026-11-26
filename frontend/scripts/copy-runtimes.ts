/**
 * Copies the pinned browser runtimes from node_modules into public/runtimes/<name>/<version>/,
 * where the language workers load them. Runs before `dev` and `build`; the folder isn't committed.
 */
import { copyFile, cp, mkdir, readdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pyodidePackage from "pyodide/package.json";
// monaco-editor's "exports" leave out package.json.
import monacoPackage from "../node_modules/monaco-editor/package.json";

const PYODIDE_FILES = [
  "pyodide.mjs",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];

const require = createRequire(import.meta.url);
const runtimes = fileURLToPath(new URL("../public/runtimes/", import.meta.url));

const pyodideSource = dirname(require.resolve("pyodide/package.json"));
const pyodideTarget = join(runtimes, "pyodide", pyodidePackage.version);
await rm(join(runtimes, "pyodide"), { recursive: true, force: true });
await mkdir(pyodideTarget, { recursive: true });
await Promise.all(
  PYODIDE_FILES.map((file) => copyFile(join(pyodideSource, file), join(pyodideTarget, file))),
);
console.log(`Pyodide ${pyodidePackage.version} → public/runtimes/pyodide`);

// Monaco's AMD build, plus its language workers under stable names (workers/ts.js, ...) for
// MonacoEnvironment.getWorker in lib/editor/monaco.ts; the originals carry a build hash.
const monacoSource = fileURLToPath(
  new URL("../node_modules/monaco-editor/min/vs", import.meta.url),
);
const monacoTarget = join(runtimes, "monaco", monacoPackage.version);
await rm(join(runtimes, "monaco"), { recursive: true, force: true });
await cp(monacoSource, join(monacoTarget, "vs"), { recursive: true });
await mkdir(join(monacoTarget, "workers"));
for (const file of await readdir(join(monacoSource, "assets"))) {
  const worker = /^(\w+)\.worker-.*\.js$/.exec(file)?.[1];
  if (worker) {
    await copyFile(
      join(monacoSource, "assets", file),
      join(monacoTarget, "workers", `${worker}.js`),
    );
  }
}
console.log(`Monaco ${monacoPackage.version} → public/runtimes/monaco`);
