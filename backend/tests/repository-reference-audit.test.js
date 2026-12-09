import test from "node:test";
import assert from "node:assert/strict";
import { appendFile, mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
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

function renderAuditSummary(report) {
  const lines = [
    "## EMS repository reference audit",
    "",
    `- Files scanned: **${report.scannedFiles}**`,
    `- Source modules scanned: **${report.scannedSourceFiles}**`,
    `- Static relative imports resolved: **${report.staticRelativeImports}**`,
    `- Unresolved relative imports: **${report.unresolvedRelativeImports.length}**`,
    `- Runtime-reachable modules: **${report.reachableRuntimeModules}**`,
    `- Markdown links checked: **${report.markdownLinksChecked}**`,
    `- Unresolved local Markdown links: **${report.unresolvedMarkdownLinks.length}**`,
    "",
    "### Configured filename references",
    "",
  ];

  const grouped = new Map();
  for (const item of report.targetReferences) {
    if (!grouped.has(item.target)) grouped.set(item.target, []);
    grouped.get(item.target).push(item);
  }
  const configuredTargets = report.referenceTargets ?? [...grouped.keys()];
  for (const target of [...new Set(configuredTargets)].sort()) {
    const refs = grouped.get(target) ?? [];
    lines.push(`#### \`${target}\` — ${refs.length} reference(s)`);
    if (!refs.length) lines.push("- No active text references found.");
    for (const ref of refs.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)) {
      lines.push(`- ${ref.category}: \`${ref.file}:${ref.line}\``);
    }
    lines.push("");
  }

  lines.push("### Unresolved relative imports", "");
  if (!report.unresolvedRelativeImports.length) lines.push("None.");
  for (const item of report.unresolvedRelativeImports) {
    lines.push(`- \`${item.from}:${item.line}\` → \`${item.specifier}\` (${item.reason})`);
  }
  lines.push("", "### Unresolved local Markdown links", "");
  if (!report.unresolvedMarkdownLinks.length) lines.push("None.");
  for (const item of report.unresolvedMarkdownLinks) {
    lines.push(`- \`${item.file}:${item.line}\` → \`${item.target}\``);
  }
  lines.push(
    "",
    `### Modules not statically reachable — ${report.modulesNotStaticallyReachable.length} manual-review candidate(s)`,
    "",
    "> **These are not deletion recommendations.** Computed imports, runtime registration, generated paths, test discovery, framework conventions and other dynamic references require manual review.",
    "",
    "<details><summary>Show all static-reachability review candidates</summary>",
    "",
  );
  if (!report.modulesNotStaticallyReachable.length) lines.push("None.");
  for (const file of report.modulesNotStaticallyReachable) lines.push(`- \`${file}\``);
  lines.push(
    "",
    "</details>",
    "",
    "_Read-only audit. No files were renamed or deleted by this test._",
    "",
  );
  return lines.join("\n");
}

async function publishAuditSummary(report) {
  const summary = renderAuditSummary(report);
  console.log(summary);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) await appendFile(summaryPath, `${summary}\n`, "utf8");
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

test("reference scanner reports the actual import line after leading comments", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ems-reference-line-"));
  try {
    await write(root, "scripts/repository-audit.config.json", JSON.stringify({
      schema_version: 1,
      runtime_entrypoints: ["backend/server.js"],
      reference_targets: ["backend/backend_routes_example.js"],
      ignored_directories: [],
    }));
    await write(root, "backend/server.js", "// first comment\n/* second comment */\nimport routes from \"./backend_routes_example.js\";\n");
    await write(root, "backend/backend_routes_example.js", "export default {};\n");
    const report = await auditRepository(root);
    const reference = report.targetReferences.find((item) => item.file === "backend/server.js");
    assert.equal(reference?.line, 3);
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

test("audit summary renders exact path/line references and labels reachability as review-only", () => {
  const summary = renderAuditSummary({
    scannedFiles: 10,
    scannedSourceFiles: 4,
    staticRelativeImports: 3,
    unresolvedRelativeImports: [],
    reachableRuntimeModules: 3,
    markdownLinksChecked: 2,
    unresolvedMarkdownLinks: [],
    targetReferences: [
      { target: "backend/backend_routes_example.js", file: "backend/server.js", line: 31, category: "application source" },
    ],
    referenceTargets: ["backend/backend_routes_example.js", "web/src/orphan_candidate.js"],
    modulesNotStaticallyReachable: ["backend/legacy.js"],
  });
  assert.match(summary, /backend\/backend_routes_example\.js/);
  assert.match(summary, /backend\/server\.js:31/);
  assert.match(summary, /manual-review candidate/);
  assert.match(summary, /not deletion recommendations/i);
  assert.match(summary, /backend\/legacy\.js/);
  assert.match(summary, /web\/src\/orphan_candidate\.js.*0 reference/);
  assert.match(summary, /No active text references found/);
});

test("all repository literal relative imports resolve and full audit appears in the hosted job summary", async () => {
  const report = await auditRepository(repositoryRoot);
  assert.deepEqual(report.runtimeEntryPoints, ["backend/server.js", "web/src/main.jsx"]);
  assert.deepEqual(report.unresolvedRelativeImports, []);
  const incidentTarget = "backend/backend_routes_example.js";
  const incidentReferences = report.targetReferences.filter((item) => item.target === incidentTarget);
  const incidentImport = incidentReferences.find((item) =>
    item.file === "backend/server.js" &&
    item.reference_kind === "import-from" &&
    item.excerpt === "./backend_routes_example.js"
  );
  assert.ok(
    incidentImport,
    "The real incident router must remain imported by the backend composition root.",
  );
  assert.ok(
    Number.isInteger(incidentImport.line) && incidentImport.line > 0,
    "The incident-router reference must include a valid source line number.",
  );
  await publishAuditSummary(report);
});
