import { boxTable, realText } from "@codefrnd/shared";
import initSqlJs, { type SqlJsStatic, type Statement } from "sql.js";

// The same engine and table format as the browser runner (frontend/lib/runners/workers/sql.worker.ts),
// which matches the lab's sqlite3 3.46. The local sqlite3 shell may be a newer version that prints
// borders and decimals differently.
interface SqliteApi extends SqlJsStatic {
  UTF8ToString(pointer: number): string;
  _sqlite3_sql(statement: number): number;
  _sqlite3_column_type(statement: number, column: number): number;
  _sqlite3_column_text(statement: number, column: number): number;
  _sqlite3_column_double(statement: number, column: number): number;
}
const SQLITE_FLOAT = 2;
const SQLITE_NULL = 5;

const sqlite = (await initSqlJs()) as SqliteApi;

function pointerOf(statement: Statement) {
  const sql = statement.getSQL();
  const pointer = (Object.values(statement) as unknown[]).find(
    (value) =>
      typeof value === "number" &&
      value > 0 &&
      sqlite.UTF8ToString(sqlite._sqlite3_sql(value)) === sql,
  );
  if (typeof pointer !== "number") throw new Error("Couldn't read the statement's results");
  return pointer;
}

/** Runs a script the way a learner's Run does: every result set as a box table. */
export function runSqlScript(script: string) {
  const db = new sqlite.Database();
  let stdout = "";
  try {
    for (const statement of db.iterateStatements(script)) {
      const pointer = pointerOf(statement);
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
      if (columns.length && rows.length) stdout += boxTable(columns, rows);
    }
    return { stdout, stderr: "", ok: true };
  } catch (err) {
    return { stdout, stderr: err instanceof Error ? err.message : String(err), ok: false };
  } finally {
    db.close();
  }
}
