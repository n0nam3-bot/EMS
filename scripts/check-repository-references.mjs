#!/usr/bin/env node
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = path.resolve(path.dirname(SCRIPT_PATH), "..");
const CONFIG_PATH = path.join(path.dirname(SCRIPT_PATH), "repository-audit.config.json");
const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"]);
const TEXT_EXTENSIONS = new Set([
  ...SOURCE_EXTENSIONS, ".css", ".scss", ".html", ".md", ".json", ".yml", ".yaml",
  ".sql", ".sh", ".txt", ".toml", ".xml", ".svg", ".mjs"
]);
const RESOLVE_EXTENSIONS = [
  "", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".json", ".css", ".scss",
  ".svg", ".png", ".jpg", ".jpeg", ".webp", ".woff", ".woff2"
];

function toRepoPath(value) {
  return value.split(path.sep).join("/");
}

async function walkFiles(root, ignoredDirectories) {
  const result = [];
  async function walk(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (ignoredDirectories.has(entry.name)) continue;
        await walk(path.join(directory, entry.name));
      } else if (entry.isFile()) {
        result.push(path.join(directory, entry.name));
      }
    }
  }
  await walk(root);
  return result;
}

// Preserve line numbers while removing comments. Quoted strings remain so the
// static-import patterns can read their specifiers. Template bodies are blanked
// because computed imports inside them cannot be resolved statically.
function stripComments(source) {
  let output = "";
  let state = "code";
  let quote = "";
  let escaped = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    if (state === "line-comment") {
      if (ch === "\n") { output += "\n"; state = "code"; } else output += " ";
      continue;
    }
    if (state === "block-comment") {
      if (ch === "*" && next === "/") { output += "  "; i += 1; state = "code"; }
      else output += ch === "\n" ? "\n" : " ";
      continue;
    }
    if (state === "template") {
      if (escaped) { output += ch === "\n" ? "\n" : " "; escaped = false; continue; }
      if (ch === "\\") { output += " "; escaped = true; continue; }
      if (ch === "`") { output += " "; state = "code"; continue; }
      output += ch === "\n" ? "\n" : " ";
      continue;
    }
    if (state === "quoted") {
      output += ch;
      if (escaped) { escaped = false; continue; }
      if (ch === "\\") { escaped = true; continue; }
      if (ch === quote) state = "code";
      continue;
    }
    if (ch === "/" && next === "/") { output += "  "; i += 1; state = "line-comment"; continue; }
    if (ch === "/" && next === "*") { output += "  "; i += 1; state = "block-comment"; continue; }
    if (ch === "`") { output += " "; state = "template"; continue; }
    if (ch === "'" || ch === '"') { output += ch; quote = ch; state = "quoted"; continue; }
    output += ch;
  }
  return output;
}

function lineAt(source, index) {
  return source.slice(0, index).split("\n").length;
}

function extractLiteralSpecifiers(source, filePath) {
  const clean = stripComments(source);
  const found = [];
  const patterns = [
    { kind: "import-from", regex: /^\s*import\s+[^;\n]*?\s+from\s+["']([^"']+)["']/gm },
    { kind: "export-from", regex: /^\s*export\s+[^;\n]*?\s+from\s+["']([^"']+)["']/gm },
    { kind: "side-effect-import", regex: /^\s*import\s+["']([^"']+)["']/gm },
    { kind: "dynamic-import-literal", regex: /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g },
    { kind: "require-literal", regex: /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g },
    { kind: "css-import", regex: /^\s*@import\s+(?:url\()?\s*["']([^"']+)["']/gm },
  ];
  for (const { kind, regex } of patterns) {
    for (const match of clean.matchAll(regex)) {
      found.push({
        from: filePath,
        specifier: match[1],
        kind,
        line: lineAt(clean, (match.index ?? 0) + Math.max(match[0].search(/\S/), 0)),
      });
    }
  }
  return found;
}

function isInside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

async function resolveRelativeImport(root, fromPath, specifier) {
  const cleanSpecifier = specifier.split(/[?#]/, 1)[0];
  if (!cleanSpecifier.startsWith(".")) return { external: true };
  const base = path.resolve(root, path.dirname(fromPath), cleanSpecifier);
  if (!isInside(root, base)) return { error: "path escapes repository root" };
  const candidates = path.extname(base)
    ? [base]
    : RESOLVE_EXTENSIONS.map((extension) => `${base}${extension}`).concat(
        RESOLVE_EXTENSIONS.filter(Boolean).map((extension) => path.join(base, `index${extension}`)),
      );
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile() && isInside(root, candidate)) {
        return { resolved: toRepoPath(path.relative(root, candidate)) };
      }
    } catch { /* try the next supported extension */ }
  }
  return { error: "relative target does not exist" };
}

function classifyFile(filePath) {
  if (filePath.endsWith(".md")) return "documentation";
  if (filePath.startsWith(".github/")) return "workflow/configuration";
  if (filePath.includes("/tests/") || filePath.includes("/__tests__/")) return "test";
  if (filePath.startsWith("backend/") || filePath.startsWith("web/")) return "application source";
  return "repository configuration or tooling";
}

async function readTextIfSupported(filePath) {
  if (!TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase()) && !path.basename(filePath).startsWith(".") ) return null;
  try {
    const info = await stat(filePath);
    if (info.size > 2_000_000) return null;
    const content = await readFile(filePath);
    if (content.includes(0)) return null;
    return content.toString("utf8");
  } catch { return null; }
}

export async function auditRepository(root = DEFAULT_ROOT, options = {}) {
  const absoluteRoot = path.resolve(root);
  const config = options.config ?? JSON.parse(await readFile(path.join(absoluteRoot, "scripts/repository-audit.config.json"), "utf8"));
  const ignored = new Set(config.ignored_directories ?? [".git", "node_modules", ".vercel", "dist", "coverage", "uploads", "releases"]);
  const absoluteFiles = await walkFiles(absoluteRoot, ignored);
  const repoFiles = absoluteFiles.map((file) => toRepoPath(path.relative(absoluteRoot, file)));
  const sourceFiles = repoFiles.filter((file) => SOURCE_EXTENSIONS.has(path.extname(file).toLowerCase()));
  const imports = [];
  const unresolvedRelativeImports = [];
  const incoming = new Map();
  const graph = new Map();

  for (const sourcePath of sourceFiles) {
    const content = await readTextIfSupported(path.join(absoluteRoot, sourcePath));
    if (content == null) continue;
    const specifiers = extractLiteralSpecifiers(content, sourcePath);
    graph.set(sourcePath, []);
    for (const item of specifiers) {
      const resolved = await resolveRelativeImport(absoluteRoot, sourcePath, item.specifier);
      if (resolved.external) continue;
      if (resolved.error) {
        unresolvedRelativeImports.push({ ...item, reason: resolved.error });
        continue;
      }
      const record = { ...item, to: resolved.resolved };
      imports.push(record);
      graph.get(sourcePath).push(resolved.resolved);
      incoming.set(resolved.resolved, (incoming.get(resolved.resolved) ?? 0) + 1);
    }
  }

  const reachable = new Set();
  const queue = (config.runtime_entrypoints ?? []).filter((entry) => repoFiles.includes(entry));
  while (queue.length) {
    const current = queue.shift();
    if (reachable.has(current)) continue;
    reachable.add(current);
    for (const dependency of graph.get(current) ?? []) if (!reachable.has(dependency)) queue.push(dependency);
  }
  const reviewCandidates = sourceFiles.filter((file) => {
    if (file.startsWith("backend/tests/") || file.startsWith("backend/scripts/") || file.includes("/__tests__/")) return false;
    if (!(file.startsWith("backend/") || file.startsWith("web/src/"))) return false;
    if (new Set(config.runtime_entrypoints ?? []).has(file)) return false;
    return !reachable.has(file);
  });

  const targetReferences = [];
  const targets = options.targets ?? config.reference_targets ?? [];
  const textFiles = [];
  for (const filePath of repoFiles) {
    const content = await readTextIfSupported(path.join(absoluteRoot, filePath));
    if (content == null) continue;
    textFiles.push({ filePath, content });
    for (const target of targets) {
      const needle = target.includes("/") ? target : path.basename(target);
      const lines = content.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (line.includes(needle)) {
          targetReferences.push({ target, file: filePath, line: index + 1, category: classifyFile(filePath), excerpt: line.trim().slice(0, 220) });
        }
      });
    }
  }

  // Import-derived references are required because imports usually contain a
  // relative specifier such as "./backend_routes_example.js", not the
  // repository-root path configured in reference_targets.
  for (const item of imports) {
    if (targets.includes(item.to)) {
      targetReferences.push({
        target: item.to,
        file: item.from,
        line: item.line,
        category: classifyFile(item.from),
        excerpt: item.specifier,
        reference_kind: item.kind,
      });
    }
  }
  const referenceKeys = new Set();
  for (let index = targetReferences.length - 1; index >= 0; index -= 1) {
    const item = targetReferences[index];
    const key = `${item.target}\0${item.file}\0${item.line}`;
    if (referenceKeys.has(key)) targetReferences.splice(index, 1);
    else referenceKeys.add(key);
  }

  const markdownLinks = [];
  for (const { filePath, content } of textFiles.filter((item) => item.filePath.endsWith(".md"))) {
    const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
    for (const match of content.matchAll(regex)) {
      const raw = match[1].trim().replace(/^<|>$/g, "").split(/\s+/)[0];
      if (!raw || /^(?:https?:|mailto:|tel:|data:)/i.test(raw) || raw.startsWith("#")) continue;
      const targetPath = raw.split(/[?#]/, 1)[0];
      if (!targetPath) continue;
      const resolvedPath = targetPath.startsWith("/")
        ? targetPath.replace(/^\/+/, "")
        : toRepoPath(path.posix.normalize(path.posix.join(path.posix.dirname(filePath), targetPath)));
      const absoluteTarget = path.resolve(absoluteRoot, resolvedPath);
      let exists = isInside(absoluteRoot, absoluteTarget);
      if (exists) {
        try {
          const targetInfo = await stat(absoluteTarget);
          exists = targetInfo.isFile();
        } catch {
          try {
            const indexInfo = await stat(path.join(absoluteTarget, "README.md"));
            exists = indexInfo.isFile();
          } catch { exists = false; }
        }
      }
      if (!exists) markdownLinks.push({ file: filePath, line: lineAt(content, match.index ?? 0), target: raw });
    }
  }

  return {
    scannedFiles: repoFiles.length,
    scannedSourceFiles: sourceFiles.length,
    staticRelativeImports: imports.length,
    unresolvedRelativeImports,
    runtimeEntryPoints: (config.runtime_entrypoints ?? []).filter((entry) => repoFiles.includes(entry)),
    reachableRuntimeModules: reachable.size,
    modulesNotStaticallyReachable: reviewCandidates,
    referenceTargets: targets,
    targetReferences,
    markdownLinksChecked: markdownLinks.length + countMarkdownLinks(textFiles),
    unresolvedMarkdownLinks: markdownLinks,
  };
}

function countMarkdownLinks(textFiles) {
  let count = 0;
  const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  for (const item of textFiles) if (item.filePath.endsWith(".md")) count += [...item.content.matchAll(regex)].length;
  return count;
}

function printReport(report) {
  console.log("EMS repository reference audit");
  console.log(`Files scanned: ${report.scannedFiles}`);
  console.log(`Source modules scanned: ${report.scannedSourceFiles}`);
  console.log(`Static relative imports resolved: ${report.staticRelativeImports}`);
  console.log(`Unresolved relative imports: ${report.unresolvedRelativeImports.length}`);
  for (const item of report.unresolvedRelativeImports) console.log(`  IMPORT ${item.from}:${item.line} -> ${item.specifier} (${item.reason})`);
  console.log(`Runtime-reachable modules from declared entrypoints: ${report.reachableRuntimeModules}`);
  console.log(`Modules not statically reachable (manual review only): ${report.modulesNotStaticallyReachable.length}`);
  for (const item of report.modulesNotStaticallyReachable) console.log(`  REVIEW ${item}`);
  console.log(`Markdown links checked: ${report.markdownLinksChecked}`);
  console.log(`Unresolved local Markdown links: ${report.unresolvedMarkdownLinks.length}`);
  for (const item of report.unresolvedMarkdownLinks) console.log(`  LINK ${item.file}:${item.line} -> ${item.target}`);
  const grouped = new Map();
  for (const item of report.targetReferences) {
    if (!grouped.has(item.target)) grouped.set(item.target, []);
    grouped.get(item.target).push(item);
  }
  for (const [target, references] of grouped) {
    console.log(`References to ${target}: ${references.length}`);
    for (const item of references) console.log(`  ${item.category}: ${item.file}:${item.line}`);
  }
  console.log("NOTE: static reachability is not proof of an orphan. Review dynamic imports, runtime strings, generated paths and framework/bundler conventions before rename or deletion.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT_PATH) {
  try {
    const report = await auditRepository(DEFAULT_ROOT);
    printReport(report);
    if (report.unresolvedRelativeImports.length) process.exitCode = 1;
  } catch (error) {
    console.error(`Repository reference audit failed: ${error.stack ?? error.message}`);
    process.exitCode = 1;
  }
}
