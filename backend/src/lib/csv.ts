/** Spreadsheet apps run a cell that starts with = + - @ as a formula, so those get a leading quote. */
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** A CSV for downloads: CRLF lines, formula-safe cells. */
export const toSafeCsv = (lines: string[][]) =>
  lines.map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
