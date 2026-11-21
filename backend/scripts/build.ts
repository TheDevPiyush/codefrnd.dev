/**
 * Production build: bundles the server into dist/ for the Bun runtime. npm dependencies stay
 * external (installed at runtime); workspace packages like @codefrnd/shared ship TS source, so
 * they get bundled in.
 */
const result = await Bun.build({
  entrypoints: ["src/index.ts"],
  outdir: "dist",
  target: "bun",
  format: "esm",
  sourcemap: "linked",
  plugins: [
    {
      name: "externalize-npm-deps",
      setup(builder) {
        builder.onResolve({ filter: /^[^./]/ }, (args) =>
          args.kind === "entry-point-build" || args.path.startsWith("@codefrnd/")
            ? undefined
            : { path: args.path, external: true },
        );
      },
    },
  ],
});

for (const log of result.logs) console.log(log);
if (!result.success) process.exit(1);
for (const output of result.outputs) console.log(`built ${output.path}`);
