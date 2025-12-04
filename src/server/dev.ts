import { context, transformSync } from "esbuild";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { gjsRunner } from "./plugins/runner.js";

const ctx = await context({
  bundle: true,
  assetNames: "[name]-[hash]",
  chunkNames: "[name]-[hash]",
  entryNames: "[name]-[hash]",
  entryPoints: {
    app: "src/examples/index.tsx",
    hmr: "src/server/hmr-entrypoint.ts",
    react: "react",
    "@reactionjs/core": "src/reaction/index.ts",
    "react-refresh/runtime": "react-refresh/runtime",
  },
  external: ["gi://*"],
  format: "esm",
  jsx: "automatic",
  logLevel: "warning",
  metafile: true,
  splitting: true,
  target: "es2020",
  supported: {
    "import-meta": true,
  },
  outdir: ".reaction/build",
  plugins: [
    {
      name: "hmr-runtime",
      setup(build) {
        build.onResolve({ filter: /^hmr:runtime$/ }, () => ({
          path: "hmr:runtime",
          namespace: "hmr-runtime",
        }));

        build.onLoad({ filter: /.*/, namespace: "hmr-runtime" }, () => {
          const contents = readFileSync("src/server/hmr-runtime.ts", "utf-8");

          return {
            contents,
            loader: "ts",
          };
        });
      },
    },
    {
      name: "hmr",
      async setup(build) {
        const babel = await import("@babel/core");
        const reactRefresh = await import("react-refresh/babel");
        const jsx = await import("@babel/plugin-syntax-jsx");
        const ts = await import("@babel/plugin-syntax-typescript");

        const IS_FASH_REFRESH_ENABLED = /\$RefreshReg\$\(/;

        build.onLoad({ filter: /.*/, namespace: "file" }, (args) => {
          if (
            !args.path.match(/\.[tj]sx?$/) ||
            !existsSync(args.path) ||
            args.path.includes("node_modules") ||
            args.path.startsWith("gi://*")
          ) {
            return undefined;
          }

          const hmrId = JSON.stringify(path.relative(process.cwd(), args.path));
          const hmrPrefix = readFileSync("src/server/hmr-prefix.ts", "utf8")
            .replace(
              `import * as __hmr__ from "./hmr-runtime.js";`,
              `import * as __hmr__ from "hmr:runtime";`,
            )
            .replace(/\$id\$/g, hmrId);

          const sourceCode = readFileSync(args.path, "utf8");

          const sourceCodeWithHmr = `${hmrPrefix}\n${sourceCode}`;

          const jsWithHMR = build.esbuild.transformSync(sourceCodeWithHmr, {
            loader: args.path.endsWith("x") ? "tsx" : "ts",
            format: args.pluginData?.format ?? "esm",
            jsx: "automatic",
            jsxImportSource: "reaction",
          }).code;

          let resultCode = jsWithHMR;

          // TODO: in the future we might implement this in something differnt from babel
          // babel is slow
          const jsWithReactRefresh = babel.transformSync(jsWithHMR, {
            filename: args.path,
            ast: false,
            compact: false,
            sourceMaps: build.initialOptions.sourcemap ? "inline" : false,
            configFile: false,
            babelrc: false,
            plugins: [[reactRefresh.default, { skipEnvCheck: true }]],
          }).code;

          if (IS_FASH_REFRESH_ENABLED.test(jsWithReactRefresh)) {
            console.log("fast refresh enabled for", args.path);
            resultCode = readFileSync("src/server/hmr-wrapper.ts", "utf8")
              .replace("$hmrId$", JSON.stringify(hmrId))
              .replace("$sourceCode$", jsWithReactRefresh);
          } else {
            // console.log("fast refresh disabled for", args.path);
          }

          return {
            contents: resultCode,
            loader: args.path.endsWith("x") ? "tsx" : "ts",
            resolveDir: path.dirname(args.path),
          };
        });
      },
    },
    gjsRunner("src/examples/index.tsx"),
  ],
});

await ctx.watch();

const { hosts, port } = await ctx.serve({
  servedir: ".reaction",
  // random port
  port: 0,
});

console.log(`Dev server running:\n`);
for (const host of hosts) {
  console.log(`  http://${host}:${port}`);
}
