import { monacoLanguageForPath } from "@codefrnd/shared";
import { loader } from "@monaco-editor/react";
import { setupTypeAcquisition } from "@typescript/ata";
import type * as MonacoApi from "monaco-editor";
import type { IDisposable, IRange, editor, languages, Uri } from "monaco-editor";
import { registerPython } from "@/lib/editor/python";
// monaco-editor's "exports" leave out package.json.
import monacoPackage from "../../node_modules/monaco-editor/package.json";

/** The monaco-editor API. @monaco-editor/react's own type for it doesn't resolve with 0.5x. */
export type Monaco = typeof MonacoApi;

/**
 * Monaco, served from our own origin (copied by scripts/copy-runtimes.ts), set up like a small IDE:
 * - one TypeScript service for .js/.jsx/.ts/.tsx, so they can import each other;
 * - every project file is a model (CodeEditor syncs them), so imports resolve across files;
 * - types for npm packages (and Node's, for lab projects) fetched from jsDelivr as they're imported;
 * - completions that offer auto-imports, which Monaco's own provider doesn't ask TypeScript for;
 * - Python completions, hovers and signatures from Jedi (lib/editor/python.ts).
 */

const MONACO_URL = `/runtimes/monaco/${monacoPackage.version}`;
const WORKERS: Record<string, string> = {
  typescript: "ts",
  javascript: "ts",
  json: "json",
  css: "css",
  scss: "css",
  less: "css",
  html: "html",
};

if (typeof window !== "undefined") {
  loader.config({ paths: { vs: `${MONACO_URL}/vs` } });
  // Classic workers (Monaco starts module workers): only those let the TypeScript worker load the
  // extension below, which it does with importScripts.
  (globalThis as { MonacoEnvironment?: object }).MonacoEnvironment = {
    getWorker: (_id: string, label: string) =>
      new Worker(`${MONACO_URL}/workers/${WORKERS[label] ?? "editor"}.js`, { name: label }),
  };
}

const TS_LIKE = /\.(m|c)?[jt]sx?$/;

export const modelUri = (path: string) => `file:///${path}`;
export const editorLanguage = (path: string) =>
  TS_LIKE.test(path) ? "typescript" : monacoLanguageForPath(path);

// Adds two methods to Monaco's TypeScript worker that pass the preferences enabling auto-imports.
const TS_WORKER_EXTENSION = `
const PREFERENCES = {
  includeCompletionsForModuleExports: true,
  includeCompletionsForImportStatements: true,
  includeCompletionsWithInsertText: true,
  includeAutomaticOptionalChainCompletions: true,
  allowIncompleteCompletions: true,
  importModuleSpecifierPreference: "relative",
  importModuleSpecifierEnding: "minimal",
};
const FORMAT = { newLineCharacter: "\\n", indentSize: 2, tabSize: 2, convertTabsToSpaces: true };
self.customTSWorkerFactory = (TypeScriptWorker) =>
  class extends TypeScriptWorker {
    async getCompletions(fileName, position) {
      return this._languageService.getCompletionsAtPosition(fileName, position, PREFERENCES);
    }
    async getCompletionDetails(fileName, position, name, source, data) {
      return this._languageService.getCompletionEntryDetails(fileName, position, name, FORMAT, source, PREFERENCES, data);
    }
  };
`;

interface TextSpan {
  start: number;
  length: number;
}
interface DisplayPart {
  text: string;
}
interface CompletionEntry {
  name: string;
  kind: string;
  kindModifiers?: string;
  sortText: string;
  insertText?: string;
  filterText?: string;
  replacementSpan?: TextSpan;
  hasAction?: true;
  source?: string;
  sourceDisplay?: DisplayPart[];
  data?: unknown;
}
interface CompletionDetails {
  displayParts: DisplayPart[];
  documentation?: DisplayPart[];
  tags?: { name: string; text?: DisplayPart[] }[];
  codeActions?: {
    changes: { fileName: string; textChanges: { span: TextSpan; newText: string }[] }[];
  }[];
}
interface CompletionWorker {
  getCompletions(
    fileName: string,
    position: number,
  ): Promise<{ entries: CompletionEntry[]; isIncomplete?: true } | undefined>;
  getCompletionDetails(
    fileName: string,
    position: number,
    name: string,
    source: string | undefined,
    data: unknown,
  ): Promise<CompletionDetails | undefined>;
}
interface TsCompletionItem extends languages.CompletionItem {
  entry: CompletionEntry;
  uri: Uri;
  offset: number;
}

const text = (parts: DisplayPart[] | undefined) => parts?.map((part) => part.text).join("") ?? "";

function spanToRange(model: editor.ITextModel, span: TextSpan): IRange {
  const start = model.getPositionAt(span.start);
  const end = model.getPositionAt(span.start + span.length);
  return {
    startLineNumber: start.lineNumber,
    startColumn: start.column,
    endLineNumber: end.lineNumber,
    endColumn: end.column,
  };
}

function typeScriptCompletions(monaco: Monaco): languages.CompletionItemProvider {
  const Kind = monaco.languages.CompletionItemKind;
  const kinds: Record<string, languages.CompletionItemKind> = {
    keyword: Kind.Keyword,
    "primitive type": Kind.Keyword,
    var: Kind.Variable,
    let: Kind.Variable,
    "local var": Kind.Variable,
    parameter: Kind.Variable,
    const: Kind.Constant,
    property: Kind.Field,
    getter: Kind.Property,
    setter: Kind.Property,
    "JSX attribute": Kind.Property,
    method: Kind.Method,
    function: Kind.Function,
    "local function": Kind.Function,
    constructor: Kind.Constructor,
    class: Kind.Class,
    "local class": Kind.Class,
    interface: Kind.Interface,
    type: Kind.Interface,
    "type parameter": Kind.TypeParameter,
    enum: Kind.Enum,
    "enum member": Kind.EnumMember,
    module: Kind.Module,
    "external module name": Kind.Module,
    alias: Kind.Reference,
    directory: Kind.Folder,
    script: Kind.File,
    string: Kind.Value,
  };
  const workerFor = async (uri: Uri) =>
    (await (
      await monaco.typescript.getTypeScriptWorker()
    )(uri)) as unknown as CompletionWorker;

  return {
    triggerCharacters: [".", '"', "'", "`", "/", "@", "<", "#", " "],
    async provideCompletionItems(model, position) {
      const offset = model.getOffsetAt(position);
      const worker = await workerFor(model.uri);
      const info = await worker.getCompletions(model.uri.toString(), offset);
      if (!info || model.isDisposed()) return undefined;
      const word = model.getWordUntilPosition(position);
      const wordRange: IRange = {
        startLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endLineNumber: position.lineNumber,
        endColumn: word.endColumn,
      };
      return {
        incomplete: info.isIncomplete,
        suggestions: info.entries.map((entry): TsCompletionItem => {
          const from = entry.hasAction ? text(entry.sourceDisplay) || entry.source : undefined;
          return {
            label: from ? { label: entry.name, description: from } : entry.name,
            kind: kinds[entry.kind] ?? Kind.Property,
            sortText: entry.sortText,
            filterText: entry.filterText,
            insertText: entry.insertText ?? entry.name,
            range: entry.replacementSpan ? spanToRange(model, entry.replacementSpan) : wordRange,
            tags: entry.kindModifiers?.includes("deprecated")
              ? [monaco.languages.CompletionItemTag.Deprecated]
              : undefined,
            entry,
            uri: model.uri,
            offset,
          };
        }),
      };
    },
    async resolveCompletionItem(item) {
      const { entry, uri, offset } = item as TsCompletionItem;
      const worker = await workerFor(uri);
      const details = await worker.getCompletionDetails(
        uri.toString(),
        offset,
        entry.name,
        entry.source,
        entry.data,
      );
      const model = monaco.editor.getModel(uri);
      if (!details || !model) return item;
      const imports = (details.codeActions ?? [])
        .flatMap((action) => action.changes)
        .filter((change) => change.fileName === uri.toString())
        .flatMap((change) => change.textChanges)
        .map((change) => ({ range: spanToRange(model, change.span), text: change.newText }));
      const tags = (details.tags ?? []).map((tag) => `*@${tag.name}* ${text(tag.text)}`);
      return {
        ...item,
        detail:
          (imports.length ? `Auto import from "${text(entry.sourceDisplay)}"\n` : "") +
          text(details.displayParts),
        documentation: { value: [text(details.documentation), ...tags].join("\n\n") },
        additionalTextEdits: imports.length ? imports : undefined,
      };
    },
  };
}

let configured = false;

/** Configures Monaco once per page; call from the editor's beforeMount. */
export function setupMonaco(monaco: Monaco) {
  if (configured) return;
  configured = true;
  const defaults = monaco.typescript.typescriptDefaults;
  defaults.setCompilerOptions({
    target: monaco.typescript.ScriptTarget.ESNext,
    module: monaco.typescript.ModuleKind.ESNext,
    // Bundler, which Monaco's enum doesn't list yet: package.json "exports" and extensionless imports.
    moduleResolution: 100 as MonacoApi.typescript.ModuleResolutionKind,
    jsx: monaco.typescript.JsxEmit.ReactJSX,
    lib: ["esnext", "dom", "dom.iterable"],
    allowJs: true,
    allowImportingTsExtensions: true,
    allowNonTsExtensions: true,
    esModuleInterop: true,
    resolveJsonModule: true,
    isolatedModules: true,
    noEmit: true,
    skipLibCheck: true,
    strictNullChecks: true,
    strictFunctionTypes: true,
  });
  defaults.setEagerModelSync(true);
  defaults.setWorkerOptions({
    customWorkerPath: URL.createObjectURL(
      new Blob([TS_WORKER_EXTENSION], { type: "text/javascript" }),
    ),
  });
  defaults.setModeConfiguration({ ...defaults.modeConfiguration, completionItems: false });
  monaco.languages.registerCompletionItemProvider("typescript", typeScriptCompletions(monaco));
  registerPython(monaco);
}

const MODULE_REFERENCE =
  /\b(?:import|export)\s+(?:type\s+)?(?:[\w*{}\s,$]+?\s+from\s*)?["']([^"'\n]+)["']|\bimport\s*\(\s*["']([^"'\n]+)["']|\brequire\s*\(\s*["']([^"'\n]+)["']|<reference\s+types\s*=\s*["']([^"'\n]+)["']/g;

// The one function ATA needs from TypeScript; a regex saves loading the whole compiler for it.
const importScanner = {
  preProcessFile: (code: string) => ({
    importedFiles: [...code.matchAll(MODULE_REFERENCE)].map((match) => ({
      fileName: match[1] ?? match[2] ?? match[3] ?? match[4],
      pos: match.index,
      end: match.index + match[0].length,
    })),
    referencedFiles: [],
    libReferenceDirectives: [],
  }),
};

const acquiredFiles = new Set<string>();
let acquire: ((code: string) => Promise<void>) | null = null;

/**
 * Fetches type definitions for the packages a project imports (at package.json's versions), and
 * Node's for lab projects, whose JS/TS runs on Bun. Already fetched packages are skipped.
 */
export function acquireTypes(monaco: Monaco, files: { path: string; content: string }[]) {
  const sources = files.filter((file) => TS_LIKE.test(file.path)).map((file) => file.content);
  if (sources.length === 0) return;
  const isWeb = files.some((file) => file.path === "index.html");
  let dependencies: Record<string, string> = {};
  try {
    const pkg = files.find((file) => file.path === "package.json");
    if (pkg) dependencies = JSON.parse(pkg.content).dependencies ?? {};
  } catch {}
  // ATA reads a version from a "// types: x" comment after an import. Anything but an exact
  // version goes as its major ("^19.3.1" → 19), which ATA resolves to the newest match.
  const pinned = Object.entries(dependencies).map(([name, version]) => {
    const tag = /^\d+\.\d+\.\d+$/.test(version) ? version : (/\d+/.exec(version)?.[0] ?? "latest");
    return `import "${name}"; // types: ${tag}`;
  });
  acquire ??= setupTypeAcquisition({
    projectName: "codefrnd",
    typescript: importScanner as unknown as Parameters<
      typeof setupTypeAcquisition
    >[0]["typescript"],
    logger: { log() {}, error() {}, groupCollapsed() {}, groupEnd() {} },
    delegate: {
      receivedFile(content, path) {
        // Packages ship copies for older TypeScript versions (ts5.0/...); they'd show up twice.
        if (acquiredFiles.has(path) || /\/ts\d+\.\d+\//.test(path)) return;
        acquiredFiles.add(path);
        monaco.typescript.typescriptDefaults.addExtraLib(content, `file://${path}`);
      },
    },
  });
  // Pinned versions first, so the same packages imported in code aren't fetched again at latest.
  const run = acquire;
  void run(pinned.join("\n"))
    .then(() => run([isWeb ? "" : 'import "node:fs";', ...sources].join("\n")))
    .catch(() => {});
}

/**
 * Web projects load any npm package from esm.sh, typed or not, so an import without types is
 * `any` instead of an error. Lab projects keep the error: the lab has no npm packages.
 */
export function allowUntypedPackages(monaco: Monaco): IDisposable {
  return monaco.typescript.typescriptDefaults.addExtraLib(
    'declare module "*";',
    "file:///node_modules/@types/codefrnd-untyped/index.d.ts",
  );
}
