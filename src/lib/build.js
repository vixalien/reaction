/// @ts-check
import { build } from "esbuild";

await build({
  entryPoints: ["src/examples/index.tsx"],
  external: ["gi://*"],
  outfile: "dist/examples/index.js",
  bundle: true,
  format: "esm",
  jsx: "automatic",
});
