import initSqlJs, { type Database, type SqlJsStatic, type Statement } from "sql.js";
import { outputBatcher, type RunMessage, type WorkerMessage } from "@/lib/runners/workers/protocol";

/**
 * Runs a SQL file like the lab's `sqlite3 -bail -header -box :memory: ".read main.sql"`: every
 * statement in order on a fresh in-memory database, result sets as box tables, and the first
 * error stops the script.
 */

const WASM_URL = new URL("../../../node_modules/sql.js/dist/sql-wasm-browser.wasm", import.meta.url)
  .href;

// SQLite's C API, which the sql.js module exports alongside its JavaScript wrapper. Values are read
// as SQLite's own text, so 2.0 prints as "2.0" and 1e20 as "1.0e+20", exactly like the sqlite3 shell.
interface SqliteApi extends SqlJsStatic {
  UTF8ToString(pointer: number): string;
  _sqlite3_sql(statement: number): number;
  _sqlite3_column_type(statement: number, column: number): number;
  _sqlite3_column_text(statement: number, column: number): number;
  _sqlite3_column_double(statement: number, column: number): number;
}
const SQLITE_FLOAT = 2;
const SQLITE_NULL = 5;

const post = (message: WorkerMessage) => self.postMessage(message);
const output = outputBatcher(post);

let runtime: Promise<SqliteApi> | null = null;

self.onmessage = async ({ data: { files, entryPath } }: MessageEvent<RunMessage>) => {
  if (!runtime) {
    post({ type: "loading" });
    runtime = initSqlJs({ locateFile: () => WASM_URL }) as Promise<SqliteApi>;
  }
  let sqlite: SqliteApi;
  try {
    sqlite = await runtime;
  } catch (err) {
    runtime = null;
    post({ type: "load-failed", message: err instanceof Error ? err.message : String(err) });
    return;
  }

  post({ type: "started" });
  const script = files.find((file) => file.path === entryPath)?.content ?? "";
  const db = new sqlite.Database();
  try {
    const code = runScript(sqlite, db, script);
    output.flush();
    post({ type: "exit", code });
  } catch (err) {
    output.flush();
    post({ type: "crashed", message: err instanceof Error ? err.message : String(err) });
  } finally {
    db.close();
  }
};

function runScript(sqlite: SqliteApi, db: Database, script: string) {
  const statements = db.iterateStatements(script);
  for (;;) {
    const line = lineOfNextStatement(script, script.length - statements.getRemainingSQL().length);
    let next: IteratorResult<Statement>;
    try {
      next = statements.next();
    } catch (err) {
      output.write("stderr", `Parse error near line ${line}: ${messageOf(err)}\n`);
      return 1;
    }
    if (next.done) return 0;

    const statement = next.value;
    try {
      const pointer = pointerOf(sqlite, statement);
      const columns = statement.getColumnNames();
      const rows: string[][] = [];
      while (statement.step()) {
        rows.push(
          columns.map((_, column) => {
            const type = sqlite._sqlite3_column_type(pointer, column);
            if (type === SQLITE_NULL) return "";
            if (type === SQLITE_FLOAT)
              return realText(sqlite._sqlite3_column_double(pointer, column));
            return sqlite.UTF8ToString(sqlite._sqlite3_column_text(pointer, column));
          }),
        );
      }
      if (columns.length && rows.length) output.write("stdout", boxTable(columns, rows));
    } catch (err) {
      const message = messageOf(err);
      output.write(
        "stderr",
        `Runtime error near line ${line}: ${message} (${errorCode(message)})\n`,
      );
      return 1;
    }
  }
}

/** The sql.js Statement keeps its sqlite3_stmt pointer in a private field; find it by its SQL. */
function pointerOf(sqlite: SqliteApi, statement: Statement) {
  const sql = statement.getSQL();
  for (const value of Object.values(statement)) {
    if (
      typeof value === "number" &&
      value > 0 &&
      sqlite.UTF8ToString(sqlite._sqlite3_sql(value)) === sql
    ) {
      return value;
    }
  }
  throw new Error("Couldn't read the statement's results");
}

/** The shell reports the line where a statement starts, skipping blank lines and comments. */
function lineOfNextStatement(script: string, offset: number) {
  let i = offset;
  while (i < script.length) {
    if (/\s/.test(script[i]!)) i++;
    else if (script.startsWith("--", i))
      i = script.indexOf("\n", i) === -1 ? script.length : script.indexOf("\n", i);
    else if (script.startsWith("/*", i))
      i = script.indexOf("*/", i) === -1 ? script.length : script.indexOf("*/", i) + 2;
    else break;
  }
  return script.slice(0, i).split("\n").length;
}

/**
 * A REAL as the lab's sqlite3 (3.46) prints it, printf "%!.15g": 15 significant digits, always a
 * decimal point. Newer SQLite (in sql.js) prints 0.1 + 0.2 as 0.30000000000000004 instead of 0.3.
 */
function realText(value: number) {
  if (!Number.isFinite(value)) return Number.isNaN(value) ? "" : value > 0 ? "Inf" : "-Inf";
  if (value === 0) return "0.0";
  const [mantissa, exponentText] = value.toExponential(14).split("e");
  const exponent = Number(exponentText);
  const withPoint = (digits: string) =>
    digits.includes(".") ? digits.replace(/0+$/, "").replace(/\.$/, ".0") : `${digits}.0`;
  if (exponent < -4 || exponent >= 15) {
    const sign = exponent < 0 ? "-" : "+";
    return `${withPoint(mantissa!)}e${sign}${String(Math.abs(exponent)).padStart(2, "0")}`;
  }
  return withPoint(value.toFixed(14 - exponent));
}

const messageOf = (err: unknown) => (err instanceof Error ? err.message : String(err));

// The shell prints the result code after runtime errors. sql.js only exposes the message, so the
// code comes from the kind of error (SQLITE_CONSTRAINT = 19, SQLITE_MISMATCH = 20, SQLITE_ERROR = 1).
const errorCode = (message: string) =>
  /constraint failed/i.test(message) ? 19 : /datatype mismatch/i.test(message) ? 20 : 1;

const displayLength = (text: string) => [...text].length;

function expandTabs(text: string) {
  let column = 0;
  let result = "";
  for (const char of text) {
    if (char === "\t") {
      const spaces = 8 - (column % 8);
      result += " ".repeat(spaces);
      column += spaces;
    } else {
      result += char;
      column = char === "\n" ? 0 : column + 1;
    }
  }
  return result;
}

/** The sqlite3 shell's `.mode box`: centred headers, left-aligned cells, multi-line cells kept. */
function boxTable(columns: string[], rows: string[][]) {
  const cells = rows.map((row) => row.map((value) => expandTabs(value).split("\n")));
  const widths = columns.map((name, column) =>
    Math.max(
      displayLength(name),
      ...cells.map((row) => Math.max(...row[column]!.map(displayLength))),
    ),
  );
  const rule = (left: string, middle: string, right: string) =>
    `${left}${widths.map((width) => "─".repeat(width + 2)).join(middle)}${right}\n`;
  const pad = (text: string, width: number) => text + " ".repeat(width - displayLength(text));

  const header = columns.map((name, column) => {
    const space = widths[column]! - displayLength(name);
    const left = Math.floor(space / 2);
    return `${" ".repeat(left + 1)}${name}${" ".repeat(space - left + 1)}`;
  });
  let table = rule("┌", "┬", "┐") + `│${header.join("│")}│\n` + rule("├", "┼", "┤");
  for (const row of cells) {
    const height = Math.max(...row.map((lines) => lines.length));
    for (let line = 0; line < height; line++) {
      table += `│${row.map((lines, column) => ` ${pad(lines[line] ?? "", widths[column]!)} `).join("│")}│\n`;
    }
  }
  return table + rule("└", "┴", "┘");
}
