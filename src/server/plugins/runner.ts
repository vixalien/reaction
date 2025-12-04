import { Plugin } from "esbuild";
import { ChildProcessWithoutNullStreams, spawn } from "node:child_process";

let gjs: ChildProcessWithoutNullStreams | null = null;

function spawnConsole(entrypoint: string) {
  console.log("entry", entrypoint);
  gjs = spawn("gjs", ["-m", entrypoint]);
  gjs.stdout.pipe(process.stdout);
  gjs.stderr.pipe(process.stderr);
}

function killConsole() {
  if (!gjs || gjs.killed) return;

  console.log("[HMR] Restarting the application");

  const killed = gjs.kill();

  if (!killed) {
    gjs.kill("SIGKILL");
  }

  gjs = null;
}

export function gjsRunner(entry: string): Plugin {
  return {
    name: "gjs",
    setup(build) {
      build.onEnd((result) => {
        if (result.errors.length > 0) return;

        const appFile = Object.entries(result.metafile.outputs).find(
          ([, meta]) => {
            return meta.entryPoint === entry;
          },
        );

        if (appFile) {
          const [appPath] = appFile;

          killConsole();

          spawnConsole(appPath);
        }
      });
    },
  };
}
