import test from "node:test";
import assert from "node:assert/strict";
import { appendFile, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditRepository } from "../../scripts/check-repository-references.mjs";
const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AUDIT_REPORT_RELATIVE_PATH = "docs/architecture/audits/EMS-0024-reference-audit.md";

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
async function publishAuditSummary(report, options = {}) {
  const summary = renderAuditSummary(report);
  console.log(summary);
  const summaryPath = options.summaryPath ?? process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  // The update workflow stages every manifest-listed path after candidate tests.
  // Persist the same report in the repository so future chats and mobile owners
  // can inspect it without needing access to a private Actions job summary.
  const root = options.root ?? repositoryRoot;
  if (options.persistRepositoryReport !== false) {
    const reportRelativePath = options.reportPath ?? AUDIT_REPORT_RELATIVE_PATH;
    const reportPath = path.resolve(root, reportRelativePath);
    const rootPath = path.resolve(root);
    assert.ok(reportPath.startsWith(`${rootPath}${path.sep}`), "Audit report path must stay inside the repository root.");
    await mkdir(path.dirname(reportPath), { recursive: true });
    await writeFile(reportPath, `${summary}\n`, "utf8");
  }
  await appendFile(summaryPath, `${summary}\n`, "utf8");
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
test("hosted audit writes the durable repository report and the job summary", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ems-reference-publish-"));
  try {
    const summaryPath = path.join(root, "job-summary.md");
    await writeFile(summaryPath, "", "utf8");
    const report = {
      scannedFiles: 7,
      scannedSourceFiles: 3,
      staticRelativeImports: 2,
      unresolvedRelativeImports: [],
      reachableRuntimeModules: 3,
      markdownLinksChecked: 1,
      unresolvedMarkdownLinks: [],
      targetReferences: [
        { target: "backend/backend_routes_example.js", file: "backend/server.js", line: 31, category: "application source" },
      ],
      referenceTargets: ["backend/backend_routes_example.js"],
      modulesNotStaticallyReachable: ["backend/legacy_candidate.js"],
    };
    const expected = `${renderAuditSummary(report)}\n`;
    await publishAuditSummary(report, { root, summaryPath });
    const durablePath = path.join(root, AUDIT_REPORT_RELATIVE_PATH);
    assert.equal(await readFile(durablePath, "utf8"), expected);
    assert.equal(await readFile(summaryPath, "utf8"), expected);
    assert.match(await readFile(durablePath, "utf8"), /manual-review candidate/);
    assert.match(await readFile(durablePath, "utf8"), /backend\/server\.js:31/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
test("all repository literal relative imports resolve and the hosted audit is published", async () => {
  const report = await auditRepository(repositoryRoot);
  assert.deepEqual(report.runtimeEntryPoints, ["backend/server.js", "web/src/main.jsx"]);
  assert.deepEqual(report.unresolvedRelativeImports, []);
  const canonicalTarget = "backend/routes/incidents.routes.js";
  const canonicalReferences = report.targetReferences.filter((item) => item.target === canonicalTarget);
  const canonicalImport = canonicalReferences.find((item) =>
    item.file === "backend/server.js" &&
    item.reference_kind === "import-from" &&
    item.excerpt === "./routes/incidents.routes.js"
  );
  assert.ok(canonicalImport, "The backend composition root must import the canonical incident-router module.");
  assert.ok(Number.isInteger(canonicalImport.line) && canonicalImport.line > 0, "The canonical router import must include its source line number.");

  const legacyTarget = "backend/backend_routes_example.js";
  const legacyShimReference = report.targetReferences.find((item) =>
    item.target === legacyTarget &&
    item.file === legacyTarget &&
    item.excerpt.includes("Compatibility alias")
  );
  assert.ok(legacyShimReference, "The old path must remain a documented compatibility shim, not duplicate router logic.");
  const serverStillImportsLegacy = report.targetReferences.some((item) =>
    item.target === legacyTarget && item.file === "backend/server.js" && item.reference_kind === "import-from"
  );
  assert.equal(serverStillImportsLegacy, false, "server.js must use only the canonical route path.");
  await publishAuditSummary(report, { persistRepositoryReport: false });
});
