"use client";

import { monacoLanguageForPath } from "@codefrnd/shared";
import Editor, { type Monaco } from "@monaco-editor/react";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { tokenToHex } from "@/lib/theme-color";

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
    },
  });
  return name;
}

export function CodeEditor({
  path,
  value,
  onChange,
  onRun,
}: {
  path: string;
  value: string;
  onChange: (value: string) => void;
  /** Ctrl/Cmd+Enter. */
  onRun?: () => void;
}) {
  const [monaco, setMonaco] = useState<Monaco | null>(null);
  const [themeName, setThemeName] = useState(() =>
    typeof document === "undefined" ? "codefrnd-light" : currentThemeName(),
  );
  const runRef = useRef(onRun);

  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);

  // next-themes switches the class in its own effect, after ours, so react to the DOM change itself.
  useEffect(() => {
    if (!monaco) return;
    const observer = new MutationObserver(() => setThemeName(defineTheme(monaco)));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [monaco]);

  return (
    <Editor
      path={path}
      language={monacoLanguageForPath(path)}
      value={value}
      onChange={(next) => onChange(next ?? "")}
      theme={themeName}
      beforeMount={defineTheme}
      loading={<Spinner className="size-6 text-muted-foreground" />}
      onMount={(editor, instance) => {
        editor.addCommand(instance.KeyMod.CtrlCmd | instance.KeyCode.Enter, () =>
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
      }}
    />
  );
}
