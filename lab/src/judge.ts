import { parseSqlRows, type OutputCompare } from "@codefrnd/shared";

const lines = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n+$/, "");

const tokens = (text: string) => text.split(/\s+/).filter(Boolean).join(" ");

/** Rows compare by their values in column order, so column aliases don't matter. */
const rows = (text: string) =>
  parseSqlRows(text)?.map((row) => JSON.stringify(Object.values(row))) ?? null;

/** Whether a program's output is a correct answer, under the problem's comparison mode. */
export function outputsMatch(actual: string, expected: string, compare: OutputCompare): boolean {
  switch (compare) {
    case "exact":
      return lines(actual) === lines(expected);
    case "tokens":
      return tokens(actual) === tokens(expected);
    case "rows_ordered":
    case "rows_unordered": {
      const got = rows(actual);
      const want = rows(expected);
      if (!got || !want || got.length !== want.length) return false;
      if (compare === "rows_unordered") {
        got.sort();
        want.sort();
      }
      return got.every((row, i) => row === want[i]);
    }
  }
}
