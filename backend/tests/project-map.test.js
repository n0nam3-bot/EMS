import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

test("the documented project map resolves only to existing files inside the repository", () => {
  const check = spawnSync(process.execPath, [path.join(repoRoot, "scripts/check-project-map.mjs")], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.equal(check.status, 0, `${check.stdout || ""}${check.stderr || ""}`);
  assert.match(check.stdout, /Project map OK:/);
});
