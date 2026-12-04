import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" + hash routing means the built site works from any path or
// static host without server-side rewrites.
//
// Node 25+ exposes its own globalThis.localStorage name. When no
// --localstorage-file is supplied, that Node global is undefined, and
// Vitest 2's jsdom environment will not replace the reserved name with
// window.localStorage. Disable Node Web Storage only in Vitest fork workers
// on Node 25+ so jsdom provides the browser storage expected by the app/tests.
// Node 22 and 24 do not need this flag and must not receive it.
const nodeMajor = Number(process.versions.node.split(".")[0]);
const vitestForkExecArgv = nodeMajor >= 25 ? ["--no-webstorage"] : [];

export default defineConfig({
  plugins: [react()],
  base: "./",
  test: {
    environment: "jsdom",
    pool: "forks",
    poolOptions: {
      forks: {
        execArgv: vitestForkExecArgv,
      },
    },
  },
});
