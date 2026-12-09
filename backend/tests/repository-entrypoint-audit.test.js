import test from "node:test";
import assert from "node:assert/strict";
import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditRepository } from "../../scripts/check-repository-references.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const AUDIT_REPORT_RELATIVE_PATH = "docs/architecture/audits/EMS-0020-reference-audit.md";

async function writeFixture(root, relativePath, content) {
  const target = path.join(root, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, content, "utf8");
}

function group(report, name) {
  const result = report.entrypointGroups?.[name];
  assert.ok(result, `Expected entrypoint group '${name}' to exist.`);
  return new Set(result.reachableModules);
}

function renderAuditReport(report) {
  const lines = [
    "# EMS repository reference audit — EMS-0020",
    "",
    `- Files scanned: **${report.scannedFiles}**`,
    `- Source modules scanned: **${report.scannedSourceFiles}**`,
    `- Dependency files scanned (source + styles): **${report.scannedDependencyFiles}**`,
    `- Style modules scanned: **${report.scannedStyleFiles}**`,
    `- Static relative dependencies resolved: **${report.staticRelativeImports}**`,
    `- Unresolved relative imports: **${report.unresolvedRelativeImports.length}**`,
    `- Markdown links checked: **${report.markdownLinksChecked}**`,
    `- Unresolved local Markdown links: **${report.unresolvedMarkdownLinks.length}**`,
    "",
    "> Reachability is separated by entrypoint class. A module outside production runtime may still be required by an operational command or test. No static result alone authorizes deletion.",
    "",
    "## Entrypoint groups",
    "",
  ];
  for (const [name, details] of Object.entries(report.entrypointGroups)) {
    lines.push(`### ${name}`, "", `- Root files: **${details.entryPoints.length}**`, `- Reachable modules: **${details.reachableModuleCount}**`);
    for (const entryPoint of details.entryPoints) lines.push(`- Root: \`${entryPoint}\``);
    for (const pattern of details.unmatchedPatterns) lines.push(`- Unmatched configured pattern: \`${pattern}\``);
    lines.push("");
  }
  lines.push(
    "## Package-script entrypoints",
    "",
    "The auditor recognizes only direct `node <file>` package-script commands. Complex shell wrappers remain manual-review items. CSS/SCSS literal `@import` dependencies are included in the dependency graph.",
    "",
  );
  if (!report.packageScriptEntrypoints.length) lines.push("None detected.", "");
  for (const item of report.packageScriptEntrypoints) {
    lines.push(`- \`${item.package}\` script \`${item.script}\` → \`${item.entryPoint}\``);
  }
  lines.push(
    "",
    `## Modules not statically reachable from any configured group — ${report.modulesNotStaticallyReachable.length} manual-review candidate(s)`,
    "",
    "> These are review candidates, not deletion recommendations. Computed imports, runtime reflection, framework conventions, generated paths, SQL references and external integrations still require manual review.",
    "",
  );
  if (!report.modulesNotStaticallyReachable.length) lines.push("None.");
  for (const file of report.modulesNotStaticallyReachable) lines.push(`- \`${file}\``);
  lines.push(
    "",
    `## Modules outside production runtime — ${report.modulesNotStaticallyReachableFromRuntime.length}`,
    "",
    "> This list intentionally includes operational and test-only modules. It must not be interpreted as an orphan list.",
    "",
  );
  for (const file of report.modulesNotStaticallyReachableFromRuntime) lines.push(`- \`${file}\``);
  lines.push("", "## Configured filename references", "");
  for (const target of report.referenceTargets) {
    const references = report.targetReferences.filter((item) => item.target === target);
    lines.push(`### \`${target}\` — ${references.length} reference(s)`, "");
    if (!references.length) lines.push("No active text references found.", "");
    for (const item of references) lines.push(`- ${item.category}: \`${item.file}:${item.line}\``);
    lines.push("");
  }
  lines.push("## Unresolved references", "");
  if (!report.unresolvedRelativeImports.length && !report.unresolvedMarkdownLinks.length) lines.push("No unresolved literal relative imports or local Markdown targets were found.");
  for (const item of report.unresolvedRelativeImports) lines.push(`- Import: \`${item.from}:${item.line}\` → \`${item.specifier}\` (${item.reason})`);
  for (const item of report.unresolvedMarkdownLinks) lines.push(`- Markdown: \`${item.file}:${item.line}\` → \`${item.target}\``);
  lines.push("", "_Read-only static audit. No source files were moved, renamed or deleted._", "");
  return lines.join("\n");
}

async function publishAuditReport(report) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  const rendered = `${renderAuditReport(report)}\n`;
  const reportPath = path.resolve(repositoryRoot, AUDIT_REPORT_RELATIVE_PATH);
  assert.ok(reportPath.startsWith(`${repositoryRoot}${path.sep}`), "Audit report path must remain inside the repository.");
  await mkdir(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, rendered, "utf8");
  await appendFile(summaryPath, `${rendered}\n`, "utf8");
}

test("entrypoint groups distinguish production, package operations and discovered tests", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ems-entrypoint-audit-"));
  try {
    await writeFixture(root, "scripts/repository-audit.config.json", JSON.stringify({
      schema_version: 2,
      runtime_entrypoints: ["backend/server.js"],
      entrypoint_groups: {
        "production-runtime": ["backend/server.js", "web/src/main.jsx"],
        operations: [
          "backend/scripts/run_upgrade.js",
          "backend/scripts/bootstrap.js",
          "backend/scripts/bootstrap_platform.js",
        ],
        tests: ["backend/tests/*.test.js", "web/**/*.test.*"],
      },
      reference_targets: [],
      ignored_directories: ["node_modules", "releases", "uploads"],
    }));
    await writeFixture(root, "backend/package.json", JSON.stringify({
      scripts: { start: "node server.js", migrate: "node migrate.js", test: "node --test tests/*.test.js" },
    }));
    await writeFixture(root, "backend/server.js", 'import dispatch from "./dispatch.js";\nexport default dispatch;\n');
    await writeFixture(root, "web/src/main.jsx", 'import "./styles/base.css";\nexport default true;\n');
    await writeFixture(root, "web/src/styles/base.css", '@import "./tokens.css";\n.base { color: black; }\n');
    await writeFixture(root, "web/src/styles/tokens.css", ':root { --unit-gap: 1rem; }\n');
    await writeFixture(root, "web/src/Widget.test.jsx", 'import Widget from "./Widget.jsx";\nvoid Widget;\n');
    await writeFixture(root, "web/src/Widget.jsx", "export default true;\n");
    await writeFixture(root, "backend/dispatch.js", "export default true;\n");
    await writeFixture(root, "backend/migrate.js", 'import migration from "./migration-runner.js";\nexport default migration;\n');
    await writeFixture(root, "backend/migration-runner.js", "export default true;\n");
    await writeFixture(root, "backend/scripts/run_upgrade.js", 'import upgrade from "../upgrade.js";\nexport default upgrade;\n');
    await writeFixture(root, "backend/scripts/bootstrap.js", "export default true;\n");
    await writeFixture(root, "backend/scripts/bootstrap_platform.js", "export default true;\n");
    await writeFixture(root, "backend/upgrade.js", "export default true;\n");
    await writeFixture(root, "backend/api-client.js", "export default true;\n");
    await writeFixture(root, "backend/tests/example.test.js", 'import api from "../api-client.js";\nimport migrate from "../migrate.js";\nvoid api; void migrate;\n');
    await writeFixture(root, "backend/orphan.js", "export default false;\n");

    const report = await auditRepository(root);
    const production = group(report, "production-runtime");
    const operations = group(report, "operations");
    const tests = group(report, "tests");
    assert.equal(production.has("backend/server.js"), true);
    assert.equal(production.has("web/src/styles/base.css"), true);
    assert.equal(production.has("web/src/styles/tokens.css"), true, "CSS @import dependencies must be traversed");
    assert.equal(production.has("backend/migrate.js"), false);
    assert.equal(operations.has("backend/migrate.js"), true);
    assert.equal(operations.has("backend/migration-runner.js"), true);
    assert.equal(operations.has("backend/scripts/run_upgrade.js"), true);
    assert.equal(operations.has("backend/scripts/bootstrap.js"), true);
    assert.equal(operations.has("backend/scripts/bootstrap_platform.js"), true);
    assert.equal(tests.has("backend/api-client.js"), true);
    assert.equal(tests.has("web/src/Widget.test.jsx"), true);
    assert.equal(tests.has("web/src/Widget.jsx"), true);
    assert.equal(tests.has("backend/migrate.js"), true);
    assert.equal(report.packageScriptEntrypoints.some((item) => item.entryPoint === "backend/migrate.js" && item.script === "migrate"), true);
    assert.equal(report.modulesNotStaticallyReachable.includes("backend/migrate.js"), false);
    assert.equal(report.modulesNotStaticallyReachable.includes("backend/api-client.js"), false);
    assert.equal(report.modulesNotStaticallyReachable.includes("backend/orphan.js"), true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("current repository audit covers operational scripts, package commands, test discovery and style imports", async () => {
  const report = await auditRepository(repositoryRoot);
  const production = group(report, "production-runtime");
  const operations = group(report, "operations");
  const tests = group(report, "tests");

  assert.equal(production.has("backend/server.js"), true);
  assert.equal(operations.has("backend/migrate.js"), true, "backend migrate command must be operationally reachable");
  assert.equal(operations.has("backend/scripts/run_upgrade.js"), true, "upgrade script is called directly by the Protocol v3 workflow");
  assert.equal(operations.has("backend/scripts/bootstrap.js"), true, "company bootstrap is an explicit workflow entrypoint");
  assert.equal(operations.has("backend/scripts/bootstrap_platform.js"), true, "platform bootstrap is an explicit workflow entrypoint");
  assert.equal(operations.has("scripts/check-project-map.mjs"), true);
  assert.equal(operations.has("scripts/check-repository-references.mjs"), true);
  assert.equal(tests.has("backend/migrate.js"), true, "API integration tests also import migrate.js");
  assert.equal(tests.has("backend/api-client.js"), true, "API integration tests import api-client.js");
  assert.equal(report.entrypointGroups.tests.unmatchedPatterns.includes("backend/tests/*.test.js"), false);
  assert.equal(production.has("backend/migrate.js"), false, "migrate.js is not a production-server dependency");
  assert.equal(report.modulesNotStaticallyReachable.includes("backend/migrate.js"), false);
  assert.equal(report.modulesNotStaticallyReachable.includes("backend/api-client.js"), false);

  await publishAuditReport(report);
});
