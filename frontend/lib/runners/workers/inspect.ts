/**
 * console.log formatting as Bun prints it on the lab, so a program's output reads the same in the
 * browser: one-line arrays of simple values, objects spread over lines with trailing commas,
 * nested strings in double quotes, and nothing deeper than three levels.
 */

const MAX_DEPTH = 2;
const MAX_ARRAY_ITEMS = 100;
const ONE_LINE_WIDTH = 72;
const LINE_WIDTH = 81;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

const isPrimitive = (value: unknown) =>
  value === null || (typeof value !== "object" && typeof value !== "function");

function describeFunction(fn: { name: string }) {
  if (/^class[\s{]/.test(Function.prototype.toString.call(fn))) return `[class ${fn.name}]`;
  return fn.name ? `[Function: ${fn.name}]` : "[Function]";
}

function formatKey(key: string) {
  return IDENTIFIER.test(key) ? key : JSON.stringify(key);
}

function formatArray(items: unknown[], depth: number, indent: string, seen: Set<object>) {
  if (items.length === 0) return "[]";
  const parts: string[] = [];
  let holes = 0;
  const flushHoles = () => {
    if (holes) parts.push(`${holes} x empty item${holes === 1 ? "" : "s"}`);
    holes = 0;
  };
  for (let i = 0; i < Math.min(items.length, MAX_ARRAY_ITEMS); i++) {
    if (!(i in items)) {
      holes++;
      continue;
    }
    flushHoles();
    parts.push(format(items[i], depth + 1, `${indent}  `, seen));
  }
  flushHoles();
  const more =
    items.length > MAX_ARRAY_ITEMS ? `... ${items.length - MAX_ARRAY_ITEMS} more items` : "";

  const inner = `${indent}  `;
  if (!isPrimitive(items[0]) && items.length > 0 && 0 in items) {
    return `[\n${inner}${parts.join(", ")}${more ? `,\n${inner}${more}` : ""}\n${indent}]`;
  }
  const oneLine = `[ ${parts.join(", ")} ]`;
  if (!more && !oneLine.includes("\n") && oneLine.length + indent.length <= ONE_LINE_WIDTH) {
    return oneLine;
  }
  const lines: string[] = [];
  let line = "";
  for (const part of parts) {
    const next = line ? `${line} ${part},` : `${part},`;
    if (line && next.length > LINE_WIDTH) {
      lines.push(line);
      line = `${part},`;
    } else {
      line = next;
    }
  }
  if (line) lines.push(more ? line : line.slice(0, -1));
  if (more) lines.push(more);
  return `[\n${lines.map((l) => inner + l).join("\n")}\n${indent}]`;
}

function formatEntries(open: string, entries: string[], indent: string) {
  if (entries.length === 0) return `${open}{}`;
  return `${open}{\n${entries.map((entry) => `${indent}  ${entry},\n`).join("")}${indent}}`;
}

export function format(value: unknown, depth = 0, indent = "", seen = new Set<object>()): string {
  switch (typeof value) {
    case "string":
      return depth === 0 ? value : JSON.stringify(value);
    case "number":
      return Object.is(value, -0) ? "-0" : String(value);
    case "bigint":
      return `${value}n`;
    case "symbol":
      return value.toString();
    case "function":
      return describeFunction(value);
    case "undefined":
      return "undefined";
    case "boolean":
      return String(value);
  }
  if (value === null) return "null";
  const object = value as object;
  if (seen.has(object)) return "[Circular]";
  if (object instanceof Date)
    return isNaN(object.getTime()) ? "Invalid Date" : object.toISOString();
  if (object instanceof RegExp) return String(object);
  if (object instanceof Error) return `${object.name}: ${object.message}`;

  if (Array.isArray(object)) {
    if (depth > MAX_DEPTH) return "[Array ...]";
    seen.add(object);
    const text = formatArray(object, depth, indent, seen);
    seen.delete(object);
    return text;
  }
  if (depth > MAX_DEPTH) return "[Object ...]";

  seen.add(object);
  const nested = (item: unknown) => format(item, depth + 1, `${indent}  `, seen);
  let text: string;
  if (object instanceof Map) {
    const entries = [...object].map(([key, item]) => `${nested(key)}: ${nested(item)}`);
    text = formatEntries(`Map(${object.size}) `, entries, indent);
  } else if (object instanceof Set) {
    text = formatEntries(`Set(${object.size}) `, [...object].map(nested), indent);
  } else {
    const name = Object.getPrototypeOf(object)?.constructor?.name;
    const prefix = name && name !== "Object" ? `${name} ` : "";
    const entries = Object.entries(object).map(
      ([key, item]) => `${formatKey(key)}: ${nested(item)}`,
    );
    text = formatEntries(prefix, entries, indent);
  }
  seen.delete(object);
  return text;
}

/** console.log's arguments: printf-style placeholders in the first string, the rest spaced. */
export function formatArgs(args: unknown[]): string {
  const parts: string[] = [];
  let rest = args;
  if (typeof args[0] === "string" && args[0].includes("%")) {
    let index = 1;
    parts.push(
      args[0].replace(/%([sdifjoOc%])/g, (match, kind: string) => {
        if (kind === "%") return "%";
        if (index >= args.length) return match;
        const arg = args[index++];
        switch (kind) {
          case "s":
            return typeof arg === "string" ? arg : format(arg, 1);
          case "d":
          case "i":
            return String(Math.trunc(Number(arg)));
          case "f":
            return String(Number(arg));
          case "j":
            return JSON.stringify(arg);
          case "c":
            return "";
          default:
            return format(arg);
        }
      }),
    );
    rest = args.slice(index);
  } else if (args.length) {
    parts.push(format(args[0]));
    rest = args.slice(1);
  }
  for (const arg of rest) parts.push(format(arg));
  return parts.join(" ");
}
