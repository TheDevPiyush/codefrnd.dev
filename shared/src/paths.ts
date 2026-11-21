/** Path helpers shared by the IDE (localStorage + API) and the server. All paths are POSIX, no leading slash. */

export const MAX_NAME_LENGTH = 128;
export const MAX_PATH_DEPTH = 16;

// Disallow control chars and characters that are invalid on common filesystems.
// eslint-disable-next-line no-control-regex
const INVALID_NAME_CHARS = /[<>:"\\|?*\u0000-\u001f]/;

export function normalizePath(path: string): string {
  return path
    .replace(/\\/g, "/")
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".")
    .join("/");
}

export function isValidName(name: string): boolean {
  return (
    name.length > 0 &&
    name.length <= MAX_NAME_LENGTH &&
    name !== "." &&
    name !== ".." &&
    name.trim() === name &&
    !name.includes("/") &&
    !INVALID_NAME_CHARS.test(name)
  );
}

export function isValidPath(path: string): boolean {
  const segments = path.split("/");
  return segments.length <= MAX_PATH_DEPTH && segments.every(isValidName);
}

export function basename(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

export function dirname(path: string): string {
  const index = path.lastIndexOf("/");
  return index === -1 ? "" : path.slice(0, index);
}

export function joinPath(...parts: string[]): string {
  return normalizePath(parts.join("/"));
}

export function extname(path: string): string {
  const name = basename(path);
  const index = name.lastIndexOf(".");
  return index <= 0 ? "" : name.slice(index + 1).toLowerCase();
}

/** True if `path` is `ancestor` itself or lives somewhere beneath it. */
export function isSameOrDescendant(path: string, ancestor: string): boolean {
  return path === ancestor || path.startsWith(`${ancestor}/`);
}
