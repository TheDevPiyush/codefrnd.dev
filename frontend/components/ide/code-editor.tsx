"use client";

import Editor from "@monaco-editor/react";
import type { editor, IDisposable, IRange } from "monaco-editor";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import {
  acquireTypes,
  allowUntypedPackages,
  editorLanguage,
  modelUri,
  setupMonaco,
  type Monaco,
} from "@/lib/editor/monaco";
import { warmUpPython } from "@/lib/editor/python";
import { tokenToHex } from "@/lib/theme-color";

const TYPES_DELAY_MS = 1000;

const currentThemeName = () =>
  document.documentElement.classList.contains("dark") ? "codefrnd-dark" : "codefrnd-light";

// A separate name per mode makes every switch a real theme change for Monaco.
function defineTheme(monaco: Monaco): string {
  const name = currentThemeName();
  const dark = name === "codefrnd-dark";
  monaco.editor.defineTheme(name, {
    base: dark ? "vs-dark" : "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": tokenToHex("--background"),
      "editor.foreground": tokenToHex("--foreground"),
      "editorLineNumber.foreground": tokenToHex("--muted-foreground"),
      "editor.lineHighlightBackground": tokenToHex("--muted"),
      "editorCursor.foreground": tokenToHex("--highlight"),
      "editorWidget.background": tokenToHex("--popover"),
      "editorWidget.border": tokenToHex("--border"),
      "menu.background": tokenToHex("--popover"),
      "menu.foreground": tokenToHex("--popover-foreground"),
      "menu.selectionBackground": tokenToHex("--accent"),
      "menu.selectionForeground": tokenToHex("--accent-foreground"),
      "menu.separatorBackground": tokenToHex("--border"),
      "menu.border": tokenToHex("--border"),
    },
  });
  return name;
}

// Go to definition in another file asks the page to open it; the mounted editor that knows the
// file takes the request.
const openers = new Set<(path: string, selection?: IRange) => boolean>();
let openerRegistered = false;

export interface EditorFile {
  path: string;
  content: string;
}

export function CodeEditor({
  path,
  value,
  onChange,
  onRun,
  files,
  onOpenFile,
}: {
  path: string;
  value: string;
  onChange: (value: string) => void;
  /** Ctrl/Cmd+Enter. */
  onRun?: () => void;
  /** Every file of the project, so imports between them resolve and autocomplete. */
  files?: EditorFile[];
  /** Go to definition landed in another project file. */
  onOpenFile?: (path: string) => void;
}) {
  const [monaco, setMonaco] = useState<Monaco | null>(null);
  const [themeName, setThemeName] = useState(() =>
    typeof document === "undefined" ? "codefrnd-light" : currentThemeName(),
  );
  const runRef = useRef(onRun);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const syncedFiles = useRef(new Map<string, string>());
  const pendingReveal = useRef<{ path: string; selection: IRange } | null>(null);
  const filesRef = useRef(files);
  const openFileRef = useRef(onOpenFile);

  useEffect(() => {
    runRef.current = onRun;
    filesRef.current = files;
    openFileRef.current = onOpenFile;
  }, [onRun, files, onOpenFile]);

  // next-themes switches the class in its own effect, after ours, so react to the DOM change itself.
  useEffect(() => {
    if (!monaco) return;
    const observer = new MutationObserver(() => setThemeName(defineTheme(monaco)));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [monaco]);

  // Every project file is a model, so the language services see the whole project.
  useEffect(() => {
    if (!monaco || !files) return;
    const synced = syncedFiles.current;
    const current = new Set(files.map((file) => file.path));
    for (const [oldPath] of synced) {
      if (current.has(oldPath)) continue;
      monaco.editor.getModel(monaco.Uri.parse(modelUri(oldPath)))?.dispose();
      synced.delete(oldPath);
    }
    for (const file of files) {
      if (synced.get(file.path) === file.content) continue;
      synced.set(file.path, file.content);
      const uri = monaco.Uri.parse(modelUri(file.path));
      const model = monaco.editor.getModel(uri);
      if (!model) monaco.editor.createModel(file.content, editorLanguage(file.path), uri);
      else if (file.path !== path && model.getValue() !== file.content)
        model.setValue(file.content);
    }
  }, [monaco, files, path]);

  useEffect(() => {
    if (!monaco) return;
    const synced = syncedFiles.current;
    return () => {
      for (const syncedPath of synced.keys()) {
        monaco.editor.getModel(monaco.Uri.parse(modelUri(syncedPath)))?.dispose();
      }
      synced.clear();
    };
  }, [monaco]);

  useEffect(() => {
    if (!monaco) return;
    const timer = setTimeout(
      () => acquireTypes(monaco, files ?? [{ path, content: value }]),
      TYPES_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [monaco, files, path, value]);

  const isWebProject = files?.some((file) => file.path === "index.html") ?? false;
  useEffect(() => {
    if (!monaco || !isWebProject) return;
    const untyped: IDisposable = allowUntypedPackages(monaco);
    return () => untyped.dispose();
  }, [monaco, isWebProject]);

  const language = editorLanguage(path);
  useEffect(() => {
    if (language === "python") warmUpPython();
  }, [language]);

  useEffect(() => {
    if (!monaco) return;
    const open = (target: string, selection?: IRange) => {
      if (!filesRef.current?.some((file) => file.path === target) || !openFileRef.current) {
        return false;
      }
      if (selection) pendingReveal.current = { path: target, selection };
      openFileRef.current(target);
      return true;
    };
    openers.add(open);
    if (!openerRegistered) {
      openerRegistered = true;
      monaco.editor.registerEditorOpener({
        openCodeEditor(_source, resource, selection) {
          const target = resource.path.slice(1);
          const range =
            selection && "startLineNumber" in selection
              ? selection
              : selection
                ? {
                    startLineNumber: selection.lineNumber,
                    startColumn: selection.column,
                    endLineNumber: selection.lineNumber,
                    endColumn: selection.column,
                  }
                : undefined;
          return [...openers].some((opener) => opener(target, range));
        },
      });
    }
    return () => void openers.delete(open);
  }, [monaco]);

  useEffect(() => {
    const reveal = pendingReveal.current;
    if (!reveal || reveal.path !== path || !editorRef.current) return;
    pendingReveal.current = null;
    // After @monaco-editor/react has swapped in the model for the new path.
    requestAnimationFrame(() => {
      editorRef.current?.setSelection(reveal.selection);
      editorRef.current?.revealRangeInCenter(reveal.selection);
      editorRef.current?.focus();
    });
  }, [path]);

  return (
    <Editor
      path={modelUri(path)}
      language={language}
      value={value}
      onChange={(next) => onChange(next ?? "")}
      theme={themeName}
      // With fixedOverflowWidgets the context menu's shadow root hangs off this container, outside
      // .monaco-editor; the class gives it Monaco's theme variables to inherit.
      className="monaco-component"
      beforeMount={(instance: Monaco) => {
        setupMonaco(instance);
        defineTheme(instance);
      }}
      loading={<Spinner className="size-6 text-muted-foreground" />}
      onMount={(mounted: editor.IStandaloneCodeEditor, instance: Monaco) => {
        editorRef.current = mounted;
        mounted.addCommand(instance.KeyMod.CtrlCmd | instance.KeyCode.Enter, () =>
          runRef.current?.(),
        );
        setMonaco(instance);
      }}
      options={{
        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
        fontSize: 15,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 12 },
        tabSize: 4,
        renderLineHighlight: "line",
        smoothScrolling: true,
        cursorSmoothCaretAnimation: "on",
        // Suggestions and hovers can spill over the panels instead of being cut off.
        fixedOverflowWidgets: true,
        quickSuggestions: { other: true, comments: false, strings: true },
        suggest: { showStatusBar: true, preview: true },
        wordBasedSuggestions: "currentDocument",
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: "active", indentation: true },
        stickyScroll: { enabled: false },
      }}
    />
  );
}
