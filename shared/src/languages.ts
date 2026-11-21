/**
 * Language registry: the single source of truth for runnable languages.
 * Used by the IDE (Monaco language, starter templates), the run service (Piston runtime)
 * and the Piston install script.
 */

export const LANGUAGE_IDS = [
  "python",
  "javascript",
  "typescript",
  "c",
  "cpp",
  "java",
  "go",
  "rust",
] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

export interface LanguageDef {
  id: LanguageId;
  label: string;
  /** Piston runtime language name used in /api/v2/execute. */
  pistonLanguage: string;
  /** Piston package to install (several languages can share one, e.g. gcc). */
  pistonPackage: string;
  /** Monaco language id. */
  monaco: string;
  /** File extensions (without dot) that belong to this language. */
  extensions: string[];
  /** Default entry file for new workspaces. */
  entryFile: string;
  /** Hello-world starter content for `entryFile`. */
  template: string;
}

export const LANGUAGES: Record<LanguageId, LanguageDef> = {
  python: {
    id: "python",
    label: "Python",
    pistonLanguage: "python",
    pistonPackage: "python",
    monaco: "python",
    extensions: ["py"],
    entryFile: "main.py",
    template:
      'def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\n\nprint(greet("world"))\n',
  },
  javascript: {
    id: "javascript",
    label: "JavaScript",
    pistonLanguage: "javascript",
    pistonPackage: "node",
    monaco: "javascript",
    extensions: ["js", "mjs", "cjs"],
    entryFile: "index.js",
    template: 'console.log("Hello, world!");\n',
  },
  typescript: {
    id: "typescript",
    label: "TypeScript",
    pistonLanguage: "typescript",
    pistonPackage: "typescript",
    monaco: "typescript",
    extensions: ["ts"],
    entryFile: "index.ts",
    template:
      'const greet = (name: string): string => `Hello, ${name}!`;\n\nconsole.log(greet("world"));\n',
  },
  c: {
    id: "c",
    label: "C",
    pistonLanguage: "c",
    pistonPackage: "gcc",
    monaco: "c",
    extensions: ["c", "h"],
    entryFile: "main.c",
    template:
      '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}\n',
  },
  cpp: {
    id: "cpp",
    label: "C++",
    pistonLanguage: "c++",
    pistonPackage: "gcc",
    monaco: "cpp",
    extensions: ["cpp", "cc", "cxx", "hpp", "hh"],
    entryFile: "main.cpp",
    template:
      '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!" << std::endl;\n    return 0;\n}\n',
  },
  java: {
    id: "java",
    label: "Java",
    pistonLanguage: "java",
    pistonPackage: "java",
    monaco: "java",
    extensions: ["java"],
    entryFile: "Main.java",
    template:
      'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}\n',
  },
  go: {
    id: "go",
    label: "Go",
    pistonLanguage: "go",
    pistonPackage: "go",
    monaco: "go",
    extensions: ["go"],
    entryFile: "main.go",
    template: 'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, world!")\n}\n',
  },
  rust: {
    id: "rust",
    label: "Rust",
    pistonLanguage: "rust",
    pistonPackage: "rust",
    monaco: "rust",
    extensions: ["rs"],
    entryFile: "main.rs",
    template: 'fn main() {\n    println!("Hello, world!");\n}\n',
  },
};

export const LANGUAGE_LIST: LanguageDef[] = LANGUAGE_IDS.map((id) => LANGUAGES[id]);

export function isLanguageId(value: string): value is LanguageId {
  return (LANGUAGE_IDS as readonly string[]).includes(value);
}

/** Monaco language for a file path, falling back to plaintext. */
export function monacoLanguageForPath(path: string): string {
  const ext = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  const match = LANGUAGE_LIST.find((lang) => lang.extensions.includes(ext));
  if (match) return match.monaco;
  return EXTRA_MONACO_LANGUAGES[ext] ?? "plaintext";
}

const EXTRA_MONACO_LANGUAGES: Record<string, string> = {
  json: "json",
  md: "markdown",
  txt: "plaintext",
  html: "html",
  css: "css",
  yml: "yaml",
  yaml: "yaml",
  toml: "ini",
  sh: "shell",
};
