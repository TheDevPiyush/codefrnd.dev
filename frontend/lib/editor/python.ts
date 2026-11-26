import type { editor, languages, Position } from "monaco-editor";
import type { Monaco } from "@/lib/editor/monaco";

/**
 * Python completions, hovers and signature help from Jedi, running in Pyodide in a worker
 * (python.worker.ts). Requests carry every open Python model, so imports between project files
 * resolve.
 */

interface Described {
  detail: string;
  docs: string;
}
interface Signature {
  label: string;
  params: string[];
  index: number | null;
  docs: string;
}

let worker: Worker | null = null;
let nextId = 0;
const pending = new Map<number, (result: unknown) => void>();

/** Starts Jedi ahead of the first completion; loading it takes a few seconds. */
export function warmUpPython() {
  if (worker) return worker;
  worker = new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (event: MessageEvent<{ id: number; result: unknown }>) => {
    pending.get(event.data.id)?.(event.data.result);
    pending.delete(event.data.id);
  };
  return worker;
}

function ask<T>(
  monaco: Monaco,
  model: editor.ITextModel,
  position: Position,
  kind: "complete" | "describe" | "hover" | "signatures",
  extra: { name?: string } = {},
): Promise<T | null> {
  const files = monaco.editor
    .getModels()
    .filter((other) => other.getLanguageId() === "python" && other.uri.scheme === "file")
    .map((other) => ({ path: other.uri.path.slice(1), content: other.getValue() }));
  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve as (result: unknown) => void);
    warmUpPython().postMessage({
      id,
      request: {
        kind,
        files,
        path: model.uri.path.slice(1),
        code: model.getValue(),
        line: position.lineNumber,
        column: position.column,
        ...extra,
      },
    });
  });
}

const markdown = (described: Described) => [
  { value: `\`\`\`python\n${described.detail}\n\`\`\`` },
  ...(described.docs ? [{ value: described.docs }] : []),
];

export function registerPython(monaco: Monaco) {
  const Kind = monaco.languages.CompletionItemKind;
  const kinds: Record<string, languages.CompletionItemKind> = {
    function: Kind.Function,
    class: Kind.Class,
    module: Kind.Module,
    keyword: Kind.Keyword,
    variable: Kind.Variable,
    property: Kind.Property,
    file: Kind.File,
  };

  monaco.languages.registerCompletionItemProvider("python", {
    triggerCharacters: [".", " ", '"', "'", "/"],
    async provideCompletionItems(model, position) {
      const items = await ask<{ name: string; kind: string }[]>(
        monaco,
        model,
        position,
        "complete",
      );
      if (!items) return undefined;
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endLineNumber: position.lineNumber,
        endColumn: word.endColumn,
      };
      return {
        suggestions: items.map((item, index) => ({
          label: item.name,
          kind: kinds[item.kind] ?? Kind.Variable,
          insertText: item.name,
          // Jedi already ranks them; private names (_x) last.
          sortText: `${item.name.startsWith("_") ? 1 : 0}${String(index).padStart(4, "0")}`,
          range,
          model,
          position,
        })),
      };
    },
    async resolveCompletionItem(item) {
      const { model, position } = item as typeof item & {
        model: editor.ITextModel;
        position: Position;
      };
      if (model.isDisposed()) return item;
      const described = await ask<Described>(monaco, model, position, "describe", {
        name: typeof item.label === "string" ? item.label : item.label.label,
      });
      if (!described) return item;
      return { ...item, detail: described.detail, documentation: { value: described.docs } };
    },
  });

  monaco.languages.registerHoverProvider("python", {
    async provideHover(model, position) {
      if (!model.getWordAtPosition(position)) return undefined;
      const described = await ask<Described>(monaco, model, position, "hover");
      return described ? { contents: markdown(described) } : undefined;
    },
  });

  monaco.languages.registerSignatureHelpProvider("python", {
    signatureHelpTriggerCharacters: ["(", ","],
    signatureHelpRetriggerCharacters: [")"],
    async provideSignatureHelp(model, position) {
      const signatures = await ask<Signature[]>(monaco, model, position, "signatures");
      if (!signatures?.length) return undefined;
      return {
        value: {
          signatures: signatures.map((signature) => ({
            label: signature.label,
            documentation: signature.docs ? { value: signature.docs } : undefined,
            parameters: signature.params.map((param) => ({ label: param })),
          })),
          activeSignature: 0,
          activeParameter: signatures[0]?.index ?? 0,
        },
        dispose() {},
      };
    },
  });
}
