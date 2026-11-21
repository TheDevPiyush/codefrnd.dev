/**
 * Installs the Piston runtimes for every language in the registry (latest version of each).
 *   bun run piston:install            # everything
 *   bun run piston:install python go  # only these Piston packages
 */
import { LANGUAGE_LIST } from "@codefrnd/shared";

try {
  process.loadEnvFile();
} catch {
  // no .env: use the real environment
}

const PISTON_URL = process.env.PISTON_URL ?? "http://127.0.0.1:2000";
const ATTEMPTS = 5;

interface PistonPackage {
  language: string;
  language_version: string;
  installed: boolean;
}

async function piston<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(new URL(path, PISTON_URL), {
    ...init,
    headers: { "content-type": "application/json" },
    // Installs download hundreds of MB; Bun would otherwise drop the connection.
    timeout: false,
  });
  const body = (await res.json()) as T & { message?: string };
  if (!res.ok) throw new Error(body.message ?? `Piston responded ${res.status}`);
  return body;
}

// A failed download crashes Piston; give it time to restart before the next attempt.
async function waitForPiston() {
  for (let i = 0; i < 60; i++) {
    try {
      await piston("/api/v2/runtimes");
      return;
    } catch {
      await Bun.sleep(1000);
    }
  }
  throw new Error(`Piston at ${PISTON_URL} did not come back`);
}

async function withRetries<T>(label: string, fn: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      console.warn(
        `  ${label}: attempt ${attempt}/${ATTEMPTS} failed: ${String(err).slice(0, 160)}`,
      );
      if (attempt === ATTEMPTS) throw err;
      await waitForPiston();
    }
  }
}

function newestFirst(a: PistonPackage, b: PistonPackage) {
  const pa = a.language_version.split(".").map(Number);
  const pb = b.language_version.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

const requested = process.argv.slice(2);
const wanted = [...new Set(LANGUAGE_LIST.map((lang) => lang.pistonPackage))].filter(
  (name) => requested.length === 0 || requested.includes(name),
);

await waitForPiston();
const packages = await withRetries("package index", () =>
  piston<PistonPackage[]>("/api/v2/packages"),
);
const failed: string[] = [];

for (const name of wanted) {
  const candidates = packages.filter((pkg) => pkg.language === name).sort(newestFirst);
  const latest = candidates[0];
  if (!latest) {
    console.warn(`✗ ${name}: not in the Piston package index`);
    failed.push(name);
    continue;
  }
  const installed = candidates.find((pkg) => pkg.installed);
  if (installed) {
    console.log(`✓ ${name} ${installed.language_version} already installed`);
    continue;
  }

  console.log(`… installing ${name} ${latest.language_version}`);
  try {
    await withRetries(name, () =>
      piston("/api/v2/packages", {
        method: "POST",
        body: JSON.stringify({ language: name, version: latest.language_version }),
      }),
    );
    console.log(`✓ ${name} ${latest.language_version} installed`);
  } catch {
    failed.push(name);
  }
}

if (failed.length > 0) {
  console.error(
    `✗ Not installed: ${failed.join(", ")}. Retry: bun run piston:install ${failed.join(" ")}`,
  );
  process.exit(1);
}
