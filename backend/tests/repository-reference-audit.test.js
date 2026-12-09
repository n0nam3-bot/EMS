import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditRepository } from "../../scripts/check-repository-references.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

async function write(root, relativePath, content) {
  const target = path.join(root, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
}

test("reference scanner resolves literal imports and finds path mentions in a fixture", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ems-reference-audit-"));
  try {
    await write(root, "scripts/repository-audit.config.json", JSON.stringify({
      schema_version: 1,
      runtime_entrypoints: ["backend/server.js", "web/src/main.jsx"],
      reference_targets: ["backend/routes/legacy_name.js"],
      ignored_directories: ["node_modules", "releases", "uploads"],
    }));
    await write(root, "backend/server.js", 'import router from "./routes/legacy_name.js";\n');
    await write(root, "backend/routes/legacy_name.js", 'import helper from "../shared/helper.js";\nexport default helper;\n');
    await write(root, "backend/shared/helper.js", "export default true;\n");
    await write(root, "web/src/main.jsx", 'import React from "react";\n');
    await write(root, "README.md", "See `backend/routes/legacy_name.js` for the route.\n");
    await write(root, "releases/EMS-0001/old.md", "backend/routes/legacy_name.js is historical only.\n");

    const report = await auditRepository(root);
    assert.equal(report.unresolvedRelativeImports.length, 0);
    assert.equal(report.staticRelativeImports, 2);
    assert.equal(report.runtimeEntryPoints.length, 2);
    assert.equal(report.targetReferences.some((item) => item.file === "README.md"), true);
    assert.equal(report.targetReferences.some((item) => item.file.startsWith("releases/")), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("reference scanner reports missing relative imports", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ems-reference-missing-"));
  try {
    await write(root, "scripts/repository-audit.config.json", JSON.stringify({
      schema_version: 1,
      runtime_entrypoints: ["backend/server.js"],
      reference_targets: [],
      ignored_directories: [],
    }));
    await write(root, "backend/server.js", 'import missing from "./missing.js";\n');
    const report = await auditRepository(root);
    assert.equal(report.unresolvedRelativeImports.length, 1);
    assert.equal(report.unresolvedRelativeImports[0].specifier, "./missing.js");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("all repository literal relative imports resolve at the checked-out source", async () => {
  const report = await auditRepository(repositoryRoot);
  if (report.unresolvedRelativeImports.length) {
    console.error("Unresolved imports:", report.unresolvedRelativeImports);
  }
  console.log(
    `Repository reference audit: ${report.scannedFiles} files, ` +
    `${report.scannedSourceFiles} source modules, ${report.staticRelativeImports} relative imports, ` +
    `${report.unresolvedRelativeImports.length} unresolved.`,
  );
  assert.deepEqual(report.unresolvedRelativeImports, []);
});
