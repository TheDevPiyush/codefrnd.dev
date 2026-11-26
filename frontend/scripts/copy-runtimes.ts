/**
 * Copies the pinned browser runtimes from node_modules into public/runtimes/<name>/<version>/,
 * where the language workers load them. Runs before `dev` and `build`; the folder isn't committed.
 */
import { copyFile, mkdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pyodidePackage from "pyodide/package.json";

const PYODIDE_FILES = [
  "pyodide.mjs",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];

const source = dirname(createRequire(import.meta.url).resolve("pyodide/package.json"));
const target = fileURLToPath(new URL("../public/runtimes/pyodide", import.meta.url));

await rm(target, { recursive: true, force: true });
await mkdir(join(target, pyodidePackage.version), { recursive: true });
await Promise.all(
  PYODIDE_FILES.map((file) =>
    copyFile(join(source, file), join(target, pyodidePackage.version, file)),
  ),
);
console.log(`Pyodide ${pyodidePackage.version} → public/runtimes/pyodide`);
