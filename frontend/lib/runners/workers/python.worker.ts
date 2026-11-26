import type { loadPyodide, PyodideAPI } from "pyodide";
import pyodidePackage from "pyodide/package.json";
import {
  inputReader,
  outputBatcher,
  type RunMessage,
  type WorkerMessage,
} from "@/lib/runners/workers/protocol";

// Copied there by scripts/copy-runtimes.ts.
const PYODIDE_URL = `/runtimes/pyodide/${pyodidePackage.version}/`;

// Mirrors the lab: the project in /box, run as `python -u <entry>` from there.
const RUN_PROJECT = `
import io, os, runpy, shutil, sys, traceback

BOX = "/box"

def run_project(files, entry_path):
    for name, module in list(sys.modules.items()):
        if (getattr(module, "__file__", None) or "").startswith(BOX + "/"):
            del sys.modules[name]
    shutil.rmtree(BOX, ignore_errors=True)
    for file in files:
        path = os.path.join(BOX, file.path)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as out:
            out.write(file.content)

    entry = os.path.join(BOX, entry_path)
    os.chdir(BOX)
    sys.argv = [entry_path]
    sys.path.insert(0, os.path.dirname(entry))
    # New streams every run, so nothing typed or printed last time is left in a buffer.
    sys.stdin = open(0, "r", encoding="utf-8", closefd=False)
    sys.stdout = io.TextIOWrapper(io.FileIO(1, "w", closefd=False), encoding="utf-8", write_through=True)
    sys.stderr = io.TextIOWrapper(io.FileIO(2, "w", closefd=False), encoding="utf-8", write_through=True)
    try:
        runpy.run_path(entry, run_name="__main__")
        return 0
    except SystemExit as exit:
        if exit.code is None:
            return 0
        if isinstance(exit.code, int):
            return exit.code
        print(exit.code, file=sys.stderr)
        return 1
    except BaseException as error:
        # Start the traceback at the learner's code, not inside runpy.
        tb = error.__traceback__
        while tb is not None and not tb.tb_frame.f_code.co_filename.startswith(BOX + "/"):
            tb = tb.tb_next
        traceback.print_exception(type(error), error, tb)
        return 1
    finally:
        if os.path.dirname(entry) in sys.path:
            sys.path.remove(os.path.dirname(entry))
        os.chdir("/")
`;

const post = (message: WorkerMessage) => self.postMessage(message);
const output = outputBatcher(post);

let runtime: Promise<{ pyodide: PyodideAPI; runProject: (...args: unknown[]) => number }> | null =
  null;

async function loadRuntime() {
  const pyodideModule = (await import(/* webpackIgnore: true */ `${PYODIDE_URL}pyodide.mjs`)) as {
    loadPyodide: typeof loadPyodide;
  };
  const pyodide = await pyodideModule.loadPyodide({ indexURL: PYODIDE_URL });
  pyodide.runPython(RUN_PROJECT);
  return { pyodide, runProject: pyodide.globals.get("run_project") };
}

function outputWriter(stream: "stdout" | "stderr") {
  const decoder = new TextDecoder();
  return (bytes: Uint8Array) => {
    output.write(stream, decoder.decode(bytes, { stream: true }));
    return bytes.length;
  };
}

self.onmessage = async ({ data: message }: MessageEvent<RunMessage>) => {
  if (!runtime) {
    post({ type: "loading" });
    runtime = loadRuntime();
  }
  let python: Awaited<typeof runtime>;
  try {
    python = await runtime;
  } catch (err) {
    post({ type: "load-failed", message: err instanceof Error ? err.message : String(err) });
    return;
  }

  python.pyodide.setStdout({ write: outputWriter("stdout") });
  python.pyodide.setStderr({ write: outputWriter("stderr") });
  python.pyodide.setStdin({
    read: inputReader(message.input, () => {
      output.flush();
      post({ type: "input-wanted" });
    }).read,
  });

  post({ type: "started" });
  try {
    const code = python.runProject(message.files, message.entryPath);
    output.flush();
    post({ type: "exit", code });
  } catch (err) {
    output.flush();
    post({ type: "crashed", message: err instanceof Error ? err.message : String(err) });
  }
};
