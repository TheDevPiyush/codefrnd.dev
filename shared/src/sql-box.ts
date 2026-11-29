/**
 * Result tables exactly as the lab's sqlite3 (3.46) shell prints them with `-header -box`. Used by
 * the browser SQL runner and by the content checker, so lessons show what learners will see.
 */

/**
 * A REAL as the lab's sqlite3 (3.46) prints it, printf "%!.15g": 15 significant digits, always a
 * decimal point. Newer SQLite (in sql.js) prints 0.1 + 0.2 as 0.30000000000000004 instead of 0.3.
 */
export function realText(value: number) {
  if (!Number.isFinite(value)) return Number.isNaN(value) ? "" : value > 0 ? "Inf" : "-Inf";
  if (value === 0) return "0.0";
  const [mantissa, exponentText] = value.toExponential(14).split("e");
  const exponent = Number(exponentText);
  const withPoint = (digits: string) =>
    digits.includes(".") ? digits.replace(/0+$/, "").replace(/\.$/, ".0") : `${digits}.0`;
  if (exponent < -4 || exponent >= 15) {
    const sign = exponent < 0 ? "-" : "+";
    return `${withPoint(mantissa ?? "")}e${sign}${String(Math.abs(exponent)).padStart(2, "0")}`;
  }
  return withPoint(value.toFixed(14 - exponent));
}

// Code points, like the shell. Learner output is plain text, so grapheme clusters don't matter here.
const displayLength = (text: string) => Array.from(text).length;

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
export function boxTable(columns: string[], rows: string[][]) {
  const cells = rows.map((row) => row.map((value) => expandTabs(value).split("\n")));
  const widths = columns.map((name, column) =>
    Math.max(
      displayLength(name),
      ...cells.map((row) => Math.max(...(row[column] ?? []).map(displayLength))),
    ),
  );
  const rule = (left: string, middle: string, right: string) =>
    `${left}${widths.map((width) => "─".repeat(width + 2)).join(middle)}${right}\n`;
  const pad = (text: string, width: number) => text + " ".repeat(width - displayLength(text));

  const header = columns.map((name, column) => {
    const space = (widths[column] ?? 0) - displayLength(name);
    const left = Math.floor(space / 2);
    return `${" ".repeat(left + 1)}${name}${" ".repeat(space - left + 1)}`;
  });
  let table = rule("┌", "┬", "┐") + `│${header.join("│")}│\n` + rule("├", "┼", "┤");
  for (const row of cells) {
    const height = Math.max(...row.map((lines) => lines.length));
    for (let line = 0; line < height; line++) {
      table += `│${row.map((lines, column) => ` ${pad(lines[line] ?? "", widths[column] ?? 0)} `).join("│")}│\n`;
    }
  }
  return table + rule("└", "┴", "┘");
}
