import type { loadPyodide } from "pyodide";
import pyodidePackage from "pyodide/package.json";

// Pyodide's core is ours (scripts/copy-runtimes.ts); Jedi and parso come from Pyodide's CDN.
const PYODIDE_URL = `/runtimes/pyodide/${pyodidePackage.version}/`;
const PACKAGES_URL = `https://cdn.jsdelivr.net/pyodide/v${pyodidePackage.version}/full/`;

const JEDI = `
import json, os, jedi

ROOT = "/project"
os.makedirs(ROOT, exist_ok=True)
environment = jedi.InterpreterEnvironment()
project = jedi.Project(ROOT)
written = {}

KINDS = {"function": "function", "class": "class", "module": "module", "keyword": "keyword",
         "param": "variable", "instance": "variable", "statement": "variable",
         "property": "property", "path": "file"}

def sync(files):
    paths = {file["path"] for file in files}
    for path in [p for p in written if p not in paths]:
        os.remove(os.path.join(ROOT, path))
        del written[path]
    for file in files:
        if written.get(file["path"]) == file["content"]:
            continue
        target = os.path.join(ROOT, file["path"])
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "w", encoding="utf-8") as out:
            out.write(file["content"])
        written[file["path"]] = file["content"]

def signature_of(name):
    signatures = name.get_signatures()
    return signatures[0].to_string() if signatures else name.description

def handle(raw):
    request = json.loads(raw)
    sync(request["files"])
    script = jedi.Script(request["code"], path=os.path.join(ROOT, request["path"]),
                         environment=environment, project=project)
    line, column = request["line"], request["column"] - 1
    kind = request["kind"]
    if kind == "complete":
        return json.dumps([{"name": c.name, "kind": KINDS.get(c.type, "variable")}
                           for c in script.complete(line, column)[:300]])
    if kind == "describe":
        for c in script.complete(line, column):
            if c.name == request["name"]:
                return json.dumps({"detail": signature_of(c), "docs": c.docstring(raw=True)})
        return "null"
    if kind == "hover":
        names = script.help(line, column)
        if not names:
            return "null"
        return json.dumps({"detail": signature_of(names[0]), "docs": names[0].docstring(raw=True)})
    if kind == "signatures":
        return json.dumps([{"label": s.to_string(), "params": [p.to_string() for p in s.params],
                            "index": s.index, "docs": s.docstring(raw=True)}
                           for s in script.get_signatures(line, column)])
`;

const ready = (async () => {
  const pyodideModule = (await import(/* webpackIgnore: true */ `${PYODIDE_URL}pyodide.mjs`)) as {
    loadPyodide: typeof loadPyodide;
  };
  const pyodide = await pyodideModule.loadPyodide({
    indexURL: PYODIDE_URL,
    packageBaseUrl: PACKAGES_URL,
  });
  await pyodide.loadPackage("jedi", { messageCallback: () => {} });
  pyodide.runPython(JEDI);
  return pyodide.globals.get("handle") as (raw: string) => string;
})();

self.onmessage = async (event: MessageEvent<{ id: number; request: unknown }>) => {
  const { id, request } = event.data;
  try {
    const handle = await ready;
    self.postMessage({ id, result: JSON.parse(handle(JSON.stringify(request))) });
  } catch (err) {
    self.postMessage({ id, result: null, error: String(err) });
  }
};
