/**
 * Language registry: the languages users can pick, and how the IDE presents them.
 * How each one is compiled and run lives with the runner, in lab/src/languages.ts.
 */

export const LANGUAGE_IDS = [
  "python",
  "javascript",
  "typescript",
  "c",
  "cpp",
  "java",
  "sql",
] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

/** A project's language: a lab language, or "web" (see web.ts), which only runs in the browser. */
export const PROJECT_LANGUAGE_IDS = [...LANGUAGE_IDS, "web"] as const;
export type ProjectLanguage = (typeof PROJECT_LANGUAGE_IDS)[number];

export interface LanguageDef {
  id: LanguageId;
  label: string;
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
    monaco: "python",
    extensions: ["py"],
    entryFile: "main.py",
    template:
      'def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\n\nprint(greet("world"))\n',
  },
  javascript: {
    id: "javascript",
    label: "JavaScript",
    monaco: "javascript",
    extensions: ["js", "mjs", "cjs"],
    entryFile: "index.js",
    template: 'console.log("Hello, world!");\n',
  },
  typescript: {
    id: "typescript",
    label: "TypeScript",
    monaco: "typescript",
    extensions: ["ts"],
    entryFile: "index.ts",
    template:
      'const greet = (name: string): string => `Hello, ${name}!`;\n\nconsole.log(greet("world"));\n',
  },
  c: {
    id: "c",
    label: "C",
    monaco: "c",
    extensions: ["c", "h"],
    entryFile: "main.c",
    template:
      '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}\n',
  },
  cpp: {
    id: "cpp",
    label: "C++",
    monaco: "cpp",
    extensions: ["cpp", "cc", "cxx", "hpp", "hh"],
    entryFile: "main.cpp",
    template:
      '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!" << std::endl;\n    return 0;\n}\n',
  },
  java: {
    id: "java",
    label: "Java",
    monaco: "java",
    extensions: ["java"],
    entryFile: "Main.java",
    template:
      'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}\n',
  },
  sql: {
    id: "sql",
    label: "SQL",
    monaco: "sql",
    extensions: ["sql"],
    entryFile: "main.sql",
    template:
      "CREATE TABLE players (name TEXT, score INTEGER);\n\nINSERT INTO players VALUES\n  ('Ada', 42),\n  ('Linus', 37);\n\nSELECT name, score FROM players ORDER BY score DESC;\n",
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
  jsx: "javascript",
  tsx: "typescript",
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
