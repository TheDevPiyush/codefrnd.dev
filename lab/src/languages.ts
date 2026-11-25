import { basename, extname, type LanguageId, type RunJob } from "@codefrnd/shared";

/** The commands the sandbox runs for a language, in the box's working directory. */
interface Toolchain {
  compile?: (job: RunJob) => string[];
  run: (job: RunJob) => string[];
  /** One test of a graded run, when it is more than `run` with the test's input on stdin. */
  test?: (job: RunJob, input: string) => { command: string[]; stdin: string };
}

const sources = (job: RunJob, extensions: string[]) =>
  job.files.filter((file) => extensions.includes(extname(file.path))).map((file) => file.path);

/** The entry file's class, qualified with its package when it declares one. */
function javaMainClass(job: RunJob) {
  const entry = job.files.find((file) => file.path === job.entryPath);
  const pkg = /^\s*package\s+([\w.]+)\s*;/m.exec(entry?.content ?? "")?.[1];
  const name = basename(job.entryPath).replace(/\.java$/, "");
  return pkg ? `${pkg}.${name}` : name;
}

export const TOOLCHAINS: Record<LanguageId, Toolchain> = {
  python: { run: (job) => ["python3", "-u", job.entryPath] },
  javascript: { run: (job) => ["bun", "run", job.entryPath] },
  typescript: { run: (job) => ["bun", "run", job.entryPath] },
  // char is unsigned on ARM; -fsigned-char keeps x86 behaviour, so `(c = getchar()) != EOF` ends.
  c: {
    compile: (job) => [
      "gcc",
      "-O2",
      "-std=c17",
      "-fsigned-char",
      "-o",
      "program",
      ...sources(job, ["c"]),
      "-lm",
    ],
    run: () => ["./program"],
  },
  cpp: {
    compile: (job) => [
      "g++",
      "-O2",
      "-std=c++20",
      "-fsigned-char",
      "-o",
      "program",
      ...sources(job, ["cpp", "cc", "cxx"]),
    ],
    run: () => ["./program"],
  },
  java: {
    compile: (job) => ["javac", "-d", ".", ...sources(job, ["java"])],
    // Fewer JVM threads and a faster start, which suits short programs.
    run: (job) => [
      "java",
      "-XX:+UseSerialGC",
      "-XX:TieredStopAtLevel=1",
      "-XX:-UsePerfData",
      "-cp",
      ".",
      javaMainClass(job),
    ],
  },
  sql: {
    run: (job) => ["sqlite3", "-bail", "-header", "-box", ":memory:", `.read "${job.entryPath}"`],
    // The schema, then the test's own data, then the learner's query, with rows as JSON to compare.
    test: (job, input) => ({
      command: ["sqlite3", "-bail", "-json", ":memory:"],
      stdin: `${job.grading?.setupSql ?? ""}\n${input}\n.read "${job.entryPath}"\n`,
    }),
  },
};
