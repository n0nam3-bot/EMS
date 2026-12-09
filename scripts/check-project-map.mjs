import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(scriptPath), "..");
const mapPath = path.join(repoRoot, "project-map.json");
const fail = (message) => {
  console.error(`Project map error: ${message}`);
  process.exitCode = 1;
};

let map;
try {
  map = JSON.parse(await readFile(mapPath, "utf8"));
} catch (error) {
  fail(`cannot read project-map.json: ${error.message}`);
  process.exit();
}

if (map?.schema_version !== 1 || !Array.isArray(map.critical_paths) || !Array.isArray(map.features)) {
  fail("expected schema_version 1, critical_paths array and features array");
  process.exit();
}

const entries = map.critical_paths.map((entry) => ({ scope: "critical_paths", entry }));
const featureIds = new Set();
for (const feature of map.features) {
  if (!feature || typeof feature.id !== "string" || !feature.id.trim() || !Array.isArray(feature.paths)) {
    fail("each feature must have a non-empty string id and paths array");
    continue;
  }
  if (featureIds.has(feature.id)) {
    fail(`duplicate feature id: ${feature.id}`);
    continue;
  }
  featureIds.add(feature.id);
  entries.push(...feature.paths.map((entry) => ({ scope: `feature:${feature.id}`, entry })));
}

const unique = new Set();
const scopedPaths = new Set();
let failed = false;
const repoRealPath = await realpath(repoRoot);
for (const { scope, entry } of entries) {
  if (typeof entry !== "string" || !entry.trim() || path.isAbsolute(entry) || entry.includes("\\")) {
    console.error(`- invalid repository-relative path in ${scope}: ${String(entry)}`);
    failed = true;
    continue;
  }
  const normalized = path.posix.normalize(entry);
  if (normalized !== entry || normalized === "." || normalized === ".." || normalized.startsWith("../")) {
    console.error(`- unsafe or non-normalized path in ${scope}: ${entry}`);
    failed = true;
    continue;
  }
  const scopeKey = `${scope}\u0000${entry}`;
  if (scopedPaths.has(scopeKey)) {
    console.error(`- duplicate path in ${scope}: ${entry}`);
    failed = true;
    continue;
  }
  scopedPaths.add(scopeKey);
  if (unique.has(entry)) continue;
  unique.add(entry);
  const absolute = path.resolve(repoRoot, entry);
  if (!absolute.startsWith(`${repoRoot}${path.sep}`)) {
    console.error(`- path escapes repository: ${entry}`);
    failed = true;
    continue;
  }
  try {
    const info = await stat(absolute);
    const real = await realpath(absolute);
    if (!info.isFile() || !real.startsWith(`${repoRealPath}${path.sep}`)) {
      console.error(`- path is not a regular repository file: ${entry}`);
      failed = true;
    }
  } catch {
    console.error(`- mapped file does not exist: ${entry}`);
    failed = true;
  }
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log(`Project map OK: ${unique.size} unique repository files verified.`);
}
