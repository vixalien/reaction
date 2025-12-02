/// @ts-check
import { build } from "esbuild";

await build({
  entryPoints: ["src/examples/**"],
  external: ["gi://*"],
  outdir: "dist/examples",
  bundle: true,
  format: "esm",
  jsx: "automatic",
});
