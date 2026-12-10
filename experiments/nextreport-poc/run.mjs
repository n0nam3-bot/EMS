import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const UPSTREAM_URL = 'https://github.com/nextreport/engine.git'
const UPSTREAM_SHA = 'fb79bb5c9d4fd07548cf40ff43f49e4fa2517258'
const UPSTREAM_VERSION = '0.2.1'
const REACT_VERSION = '18.3.1'
const REACT_KONVA_COMPAT_VERSION = '18.2.16'
const OUTPUT_ROOT = process.env.RUNNER_TEMP
  ? join(process.env.RUNNER_TEMP, 'ems-nextreport-poc')
  : join(ROOT, 'artifacts', 'nextreport-poc-local')
const REPO_DIR = join(OUTPUT_ROOT, 'nextreport-engine')
const LOG_DIR = join(OUTPUT_ROOT, 'logs')
const PACKAGE_DIR = join(OUTPUT_ROOT, 'packed-workspaces')
const SUMMARY_PATH = process.env.GITHUB_STEP_SUMMARY
const STARTED_AT = new Date().toISOString()
const TOTAL_BUDGET_MS = 28 * 60 * 1000
const DEADLINE = Date.now() + TOTAL_BUDGET_MS

const result = {
  name: 'EMS isolated NextReport proof of concept',
  status: 'INCONCLUSIVE',
  started_at_utc: STARTED_AT,
  completed_at_utc: null,
  ems_candidate: 'EMS-0035',
  upstream: { repository: UPSTREAM_URL, commit: UPSTREAM_SHA, version: UPSTREAM_VERSION },
  compatibility_target: { node: process.version, react: REACT_VERSION, react_konva_override: REACT_KONVA_COMPAT_VERSION, bundler: 'Vite 5.4.21' },
  safety: { invented_data_only: true, production_dependencies_changed: false, ems_react_changed: false, database_or_permissions_changed: false },
  stages: [],
  gates: {},
  notes: [
    'This is an isolated candidate-only evaluation. A result is not approval to add NextReport to the EMS production bundle.',
    'The React-Konva compatibility override is applied only inside a disposable clone of the pinned upstream repository.',
    'Manual drag/drop, keyboard, accessibility, touch and visual acceptance remain required even when automated checks pass.',
  ],
}

function remainingMs() {
  return Math.max(0, DEADLINE - Date.now())
}

function tail(text, maxLines = 35) {
  return String(text || '').split(/\r?\n/).slice(-maxLines).join('\n').slice(-7000)
}

function runCommand(name, command, args, options = {}) {
  return new Promise((resolveResult) => {
    const cwd = options.cwd || ROOT
    const timeoutMs = Math.min(options.timeoutMs || 120000, Math.max(1000, remainingMs()))
    const logPath = join(LOG_DIR, `${name.replace(/[^a-z0-9_-]/gi, '-')}.log`)
    const outChunks = []
    const errChunks = []
    let timedOut = false
    let settled = false
    const child = spawn(command, args, {
      cwd,
      env: { ...process.env, ...(options.env || {}) },
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
      windowsHide: true,
    })
    let stdoutLength = 0
    let stderrLength = 0
    const write = (stream, chunk, collector, isStdout) => {
      const text = chunk.toString()
      collector.push(text)
      if (isStdout) stdoutLength += text.length
      else stderrLength += text.length
      const maxCaptured = 160000
      while ((isStdout ? stdoutLength : stderrLength) > maxCaptured && collector.length > 1) {
        const removed = collector.shift()
        if (isStdout) stdoutLength -= removed.length
        else stderrLength -= removed.length
      }
      stream.write(chunk)
    }
    const log = createWriteStream(logPath, { flags: 'a' })
    child.stdout.on('data', (chunk) => write(log, chunk, outChunks, true))
    child.stderr.on('data', (chunk) => write(log, chunk, errChunks, false))
    const timer = setTimeout(() => {
      timedOut = true
      try {
        if (child.pid && process.platform !== 'win32') process.kill(-child.pid, 'SIGTERM')
        else child.kill('SIGTERM')
      } catch {}
      setTimeout(() => {
        try {
          if (child.pid && process.platform !== 'win32') process.kill(-child.pid, 'SIGKILL')
          else child.kill('SIGKILL')
        } catch {}
      }, 2500).unref()
    }, timeoutMs)
    const finish = (code, signal, error = null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      log.end()
      const stage = {
        name,
        command: [command, ...args].join(' '),
        cwd,
        exit_code: code,
        signal: signal || null,
        timed_out: timedOut,
        duration_ms: Date.now() - started,
        log_file: logPath,
        stdout_tail: tail(outChunks.join('')),
        stderr_tail: tail(errChunks.join('')),
        error: error ? String(error.message || error) : null,
      }
      result.stages.push(stage)
      resolveResult(stage)
    }
    const started = Date.now()
    child.on('error', (error) => finish(null, null, error))
    child.on('close', (code, signal) => finish(code, signal))
  })
}

function runSync(name, command, args, options = {}) {
  const cwd = options.cwd || ROOT
  const timeoutMs = Math.min(options.timeoutMs || 60000, Math.max(1000, remainingMs()))
  const logPath = join(LOG_DIR, `${name.replace(/[^a-z0-9_-]/gi, '-')}.log`)
  const started = Date.now()
  const res = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...(options.env || {}) },
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 12 * 1024 * 1024,
    windowsHide: true,
  })
  const stdout = res.stdout || ''
  const stderr = res.stderr || ''
  writeFileSync(logPath, `${stdout}\n--- STDERR ---\n${stderr}`, 'utf8')
  const stage = {
    name,
    command: [command, ...args].join(' '),
    cwd,
    exit_code: typeof res.status === 'number' ? res.status : null,
    signal: res.signal || null,
    timed_out: Boolean(res.error && (res.error.code === 'ETIMEDOUT' || /timed out/i.test(res.error.message))),
    duration_ms: Date.now() - started,
    log_file: logPath,
    stdout_tail: tail(stdout),
    stderr_tail: tail(stderr),
    error: res.error ? String(res.error.message || res.error) : null,
  }
  result.stages.push(stage)
  return stage
}

function writeSummary() {
  const failed = result.stages.filter((stage) => stage.exit_code !== 0)
  const lines = [
    '## EMS-0035 — NextReport isolated proof-of-concept',
    '',
    `- **Outcome:** ${result.status}`,
    `- **Pinned upstream:** \`${UPSTREAM_SHA}\` (NextReport ${UPSTREAM_VERSION})`,
    `- **EMS target:** React ${REACT_VERSION} + Vite 5.4.21; temporary React-Konva ${REACT_KONVA_COMPAT_VERSION} override only inside disposable clone`,
    `- **Stages recorded:** ${result.stages.length}`,
    `- **Command failures/timeouts:** ${failed.length}`,
    '- **Data:** invented fixtures only; no EMS production data or credentials were used.',
    '- **Production impact:** none; no EMS application dependencies or runtime files were modified by this experiment.',
    '',
    '### Gate results',
    '',
    '| Gate | Result |',
    '|---|---|',
    ...Object.entries(result.gates).map(([gate, value]) => `| ${gate} | ${typeof value === 'object' ? value.status : String(value)} |`),
    '',
    '### Stage evidence',
    '',
    ...result.stages.map((stage) => `- **${stage.name}:** ${stage.exit_code === 0 ? 'exit 0' : stage.timed_out ? 'timed out' : `exit ${stage.exit_code ?? 'not started'}`} (${Math.round(stage.duration_ms / 1000)}s). Local log: \`${stage.log_file}\``),
    ...(result.package_distribution?.length ? ['', '### Workspace package distribution', '', '| Package | Source version | Packed | Unresolved workspace protocol | License |', '|---|---:|---:|---:|---|', ...result.package_distribution.map((item) => `| ${item.name} | ${item.source_version || 'unknown'} | ${item.packed ? 'yes' : 'no'} | ${item.unresolved_workspace_protocol ? 'yes' : 'no'} | ${item.manifest_license || 'not declared'} |`)] : []),
    ...(result.npm_registry?.length ? ['', '### npm registry visibility', '', ...result.npm_registry.map((item) => `- \`${item.name}@${UPSTREAM_VERSION}\`: ${item.published_at_pinned_version ? 'published' : `not confirmed (${String(item.output).slice(0, 180)})`}`)] : []),
    ...(result.react_dependency_tree ? ['', '### Temporary React dependency tree', '', '```text', tail(result.react_dependency_tree, 18), '```'] : []),
    ...result.stages.flatMap((stage) => {
      const output = tail(stage.stderr_tail || stage.stdout_tail || stage.error || '', 18).trim()
      return output ? ['', `**Diagnostic tail — ${stage.name}:**`, '```text', output.slice(-2200), '```'] : []
    }),
    '',
    '### Decision rule',
    '',
    'This POC does not automatically adopt NextReport. Any critical source reproducibility, React 18 designer integration, renderer correctness, package-distribution, licensing, security or operational failure is a **NO-GO**. Automated success still requires manual desktop/tablet/phone, accessibility, drag/drop, keyboard and owner acceptance.',
    '',
  ]
  const summary = lines.join('\n')
  if (SUMMARY_PATH) {
    try {
      writeFileSync(SUMMARY_PATH, `${readFileSync(SUMMARY_PATH, 'utf8')}\n${summary}`, 'utf8')
    } catch {
      writeFileSync(SUMMARY_PATH, summary, 'utf8')
    }
  }
  console.log(summary)
}

function writeResult() {
  result.completed_at_utc = new Date().toISOString()
  const gates = Object.values(result.gates)
  const criticalFailure = gates.some((gate) => gate && typeof gate === 'object' && gate.critical && gate.status === 'FAIL')
  const incomplete = gates.some((gate) => gate && typeof gate === 'object' && gate.status !== 'PASS')
  if (result.status === 'SKIPPED_NOT_EMS0035_CANDIDATE') { /* preserve explicit skip */ }
  else if (criticalFailure) result.status = 'NO_GO'
  else if (incomplete) result.status = 'INCONCLUSIVE'
  else result.status = 'AUTOMATED_CHECKS_PASSED_MANUAL_ACCEPTANCE_PENDING'
  mkdirSync(OUTPUT_ROOT, { recursive: true })
  writeFileSync(join(OUTPUT_ROOT, 'report.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  writeSummary()
}

function gate(status, detail, critical = true) {
  result.gates[detail.name] = { status, detail: detail.message, critical }
}

async function main() {
  const version = JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8'))
  const candidateContext = process.env.GITHUB_ACTIONS === 'true'
    && process.env.GITHUB_WORKFLOW === 'Update and set up'
    && process.env.GITHUB_EVENT_NAME === 'push'
    && process.env.GITHUB_REF === 'refs/heads/main'
    && version.version === 'EMS-0035'
    && version.sequence === 35
  if (!candidateContext) {
    result.status = 'SKIPPED_NOT_EMS0035_CANDIDATE'
    result.notes.push(`Skipped safely: candidate context did not match. Workflow=${process.env.GITHUB_WORKFLOW || 'local/unknown'}; event=${process.env.GITHUB_EVENT_NAME || 'local/unknown'}; ref=${process.env.GITHUB_REF || 'local/unknown'}; version=${version.version} sequence=${version.sequence}.`)
    console.log('NextReport POC skipped: this is not the EMS-0035 upload candidate preflight.')
    return
  }

  mkdirSync(LOG_DIR, { recursive: true })
  mkdirSync(PACKAGE_DIR, { recursive: true })
  if (existsSync(REPO_DIR)) {
    const rm = runSync('clean-previous-clone', 'rm', ['-rf', REPO_DIR], { timeoutMs: 30000 })
    if (rm.exit_code !== 0) throw new Error('Unable to clear previous isolated NextReport checkout.')
  }
  mkdirSync(OUTPUT_ROOT, { recursive: true })

  let stage = await runCommand('clone-pinned-upstream', 'git', ['clone', '--filter=blob:none', '--no-checkout', UPSTREAM_URL, REPO_DIR], { cwd: OUTPUT_ROOT, timeoutMs: 90000 })
  if (stage.exit_code !== 0) {
    gate('FAIL', { name: 'Pinned upstream checkout', message: 'Unable to clone the pinned NextReport repository.' })
    return
  }
  stage = await runCommand('checkout-pinned-sha', 'git', ['checkout', '--detach', UPSTREAM_SHA], { cwd: REPO_DIR, timeoutMs: 45000 })
  const head = runSync('verify-upstream-sha', 'git', ['rev-parse', 'HEAD'], { cwd: REPO_DIR, timeoutMs: 15000 })
  const exactCommit = stage.exit_code === 0 && head.exit_code === 0 && head.stdout_tail.trim() === UPSTREAM_SHA
  gate(exactCommit ? 'PASS' : 'FAIL', { name: 'Pinned upstream checkout', message: exactCommit ? `Checked out exact ${UPSTREAM_SHA}.` : `Expected ${UPSTREAM_SHA}; received ${head.stdout_tail.trim()}.` })
  if (!exactCommit) return

  const upstreamManifest = JSON.parse(readFileSync(join(REPO_DIR, 'package.json'), 'utf8'))
  const upstreamLicense = existsSync(join(REPO_DIR, 'LICENSE')) ? readFileSync(join(REPO_DIR, 'LICENSE'), 'utf8') : ''
  const rootLicense = upstreamManifest.license === 'MIT' && /MIT License/i.test(upstreamLicense)
  gate(rootLicense ? 'PASS' : 'FAIL', { name: 'Upstream license notice', message: rootLicense ? 'Pinned source manifest and root LICENSE both declare MIT.' : 'MIT license declaration or license file was not confirmed.' })
  const nodeFloor = upstreamManifest.engines?.node?.match(/>=\s*(\d+)/)
  const nodeMajor = Number(process.versions.node.split('.')[0])
  const nodeEngineCompatible = !nodeFloor || nodeMajor >= Number(nodeFloor[1])
  gate(nodeEngineCompatible ? 'PASS' : 'FAIL', { name: 'Node runtime compatibility', message: nodeEngineCompatible ? `Hosted candidate runtime ${process.version} satisfies upstream Node requirement ${upstreamManifest.engines?.node || 'not specified'}.` : `Hosted candidate runtime ${process.version} does not satisfy upstream Node requirement ${upstreamManifest.engines.node}.` })
  if (!nodeEngineCompatible) return

  stage = await runCommand('install-pinned-pnpm', 'npm', ['install', '--global', 'pnpm@10.33.0', '--no-audit', '--no-fund'], { cwd: REPO_DIR, timeoutMs: 90000 })
  if (stage.exit_code !== 0) {
    gate('FAIL', { name: 'Pinned toolchain install', message: 'Could not install the pinned pnpm version.' })
    return
  }
  const pnpmVersion = runSync('verify-pnpm-version', 'pnpm', ['--version'], { cwd: REPO_DIR, timeoutMs: 15000 })
  gate(pnpmVersion.exit_code === 0 && pnpmVersion.stdout_tail.trim() === '10.33.0' ? 'PASS' : 'FAIL', { name: 'Pinned toolchain install', message: `Node ${process.version}; pnpm ${pnpmVersion.stdout_tail.trim() || 'unknown'}.` })
  if (pnpmVersion.exit_code !== 0 || pnpmVersion.stdout_tail.trim() !== '10.33.0') return

  stage = await runCommand('upstream-frozen-install', 'pnpm', ['install', '--frozen-lockfile', '--no-audit'], { cwd: REPO_DIR, timeoutMs: 360000, env: { PUPPETEER_CACHE_DIR: join(OUTPUT_ROOT, 'puppeteer-cache') } })
  gate(stage.exit_code === 0 ? 'PASS' : 'FAIL', { name: 'Upstream frozen install', message: stage.exit_code === 0 ? 'Pinned lockfile installed successfully.' : 'The frozen upstream install failed or timed out.' })
  if (stage.exit_code !== 0) return

  const checks = []
  const qualityCommands = [
    ['upstream-build', ['build'], 360000],
    ['upstream-lint', ['lint'], 240000],
    ['upstream-typecheck', ['typecheck'], 240000],
    ['upstream-tests', ['test'], 360000],
  ]
  for (const [name, args, timeoutMs] of qualityCommands) {
    if (remainingMs() < 90000) break
    checks.push(await runCommand(name, 'pnpm', args, { cwd: REPO_DIR, timeoutMs }))
    if (checks.at(-1).exit_code !== 0) break
  }
  const allQualityCommandsRan = checks.length === qualityCommands.length
  const checksPass = allQualityCommandsRan && checks.every((check) => check.exit_code === 0)
  if (checks.some((check) => check.exit_code !== 0)) {
    gate('FAIL', { name: 'Upstream quality commands', message: 'A pinned upstream build/lint/typecheck/test command failed or timed out. Later checks were stopped to preserve the candidate job time budget.' })
  } else if (checksPass) {
    gate('PASS', { name: 'Upstream quality commands', message: 'Build, lint, typecheck and tests all exited zero sequentially at the pinned commit.' })
  } else {
    gate('WARN', { name: 'Upstream quality commands', message: `Only ${checks.length} of ${qualityCommands.length} upstream quality commands completed before the POC time budget was nearly exhausted.` }, false)
  }
  if (!checksPass || remainingMs() < 12 * 60 * 1000) {
    result.notes.push('Designer integration and browser/PDF checks were skipped because upstream quality gates failed, were incomplete, or the time budget was low.')
    return
  }

  // Inspect actual workspace package tarballs rather than assuming a monorepo install is publishable.
  const packageDirs = readdirSync(join(REPO_DIR, 'packages'), { withFileTypes: true }).filter((entry) => entry.isDirectory())
  const packages = []
  for (const entry of packageDirs) {
    const packagePath = join(REPO_DIR, 'packages', entry.name, 'package.json')
    if (!existsSync(packagePath)) continue
    const manifest = JSON.parse(readFileSync(packagePath, 'utf8'))
    if (typeof manifest.name === 'string' && manifest.name.startsWith('@nextreport/')) packages.push({ dir: join(REPO_DIR, 'packages', entry.name), name: manifest.name, version: manifest.version })
  }
  const packageResults = []
  for (const item of packages) {
    if (remainingMs() < 5 * 60 * 1000) break
    const packed = await runCommand(`pack-${item.name}`, 'pnpm', ['pack', '--pack-destination', PACKAGE_DIR], { cwd: item.dir, timeoutMs: 45000 })
    const matching = readdirSync(PACKAGE_DIR).filter((file) => file.endsWith('.tgz') && file.includes(item.name.replace('@', '').replace('/', '-')))
    const tarball = matching.at(-1)
    let tarManifest = null
    if (packed.exit_code === 0 && tarball) {
      const tar = runSync(`inspect-${item.name}`, 'tar', ['-xOf', join(PACKAGE_DIR, tarball), 'package/package.json'], { cwd: REPO_DIR, timeoutMs: 15000 })
      if (tar.exit_code === 0) {
        try { tarManifest = JSON.parse(readFileSync(tar.log_file, 'utf8').split('\n--- STDERR ---\n')[0]) } catch {}
      }
    }
    const unresolved = tarManifest ? JSON.stringify({ dependencies: tarManifest.dependencies, optionalDependencies: tarManifest.optionalDependencies, peerDependencies: tarManifest.peerDependencies }).includes('workspace:') : true
    packageResults.push({ name: item.name, source_version: item.version, packed: packed.exit_code === 0 && Boolean(tarball), tarball: tarball || null, unresolved_workspace_protocol: unresolved, manifest_license: tarManifest?.license || null })
  }
  const requiredPackages = ['@nextreport/schema', '@nextreport/engine-core', '@nextreport/renderer-html', '@nextreport/renderer-pdf', '@nextreport/canvas', '@nextreport/ui-designer', '@nextreport/ui-viewer']
  const missingRequiredPackages = requiredPackages.filter((name) => !packageResults.some((item) => item.name === name && item.packed && !item.unresolved_workspace_protocol))
  const packagesPass = packageResults.length > 0 && missingRequiredPackages.length === 0 && packageResults.every((item) => item.packed && !item.unresolved_workspace_protocol)
  result.package_distribution = packageResults
  result.missing_required_packages = missingRequiredPackages
  gate(packagesPass ? 'PASS' : 'FAIL', { name: 'Workspace package distribution', message: packagesPass ? `${packageResults.length} @nextreport workspace packages packed without unresolved workspace references; all required packages are present.` : `Required packages missing or unpackable: ${missingRequiredPackages.join(', ') || 'one or more workspace packages'}. Inspect package_distribution.` })

  // Capture registry publication status; an unpublished UI package can still be consumed through a maintained fork.
  const npmRegistry = []
  for (const name of ['@nextreport/engine', '@nextreport/ui-designer', '@nextreport/ui-viewer', '@nextreport/engine-core', '@nextreport/renderer-html', '@nextreport/renderer-pdf']) {
    if (remainingMs() < 4 * 60 * 1000) break
    const view = runSync(`npm-view-${name}`, 'npm', ['view', `${name}@${UPSTREAM_VERSION}`, 'version'], { cwd: REPO_DIR, timeoutMs: 20000 })
    npmRegistry.push({ name, published_at_pinned_version: view.exit_code === 0, output: view.stdout_tail.trim() || view.stderr_tail.trim() })
  }
  result.npm_registry = npmRegistry

  // Create a disposable React 18 + Vite harness inside the cloned upstream workspace.
  const appDir = join(REPO_DIR, 'apps', 'ems-react18-poc')
  mkdirSync(join(appDir, 'src'), { recursive: true })
  const rootManifestPath = join(REPO_DIR, 'package.json')
  const rootManifest = JSON.parse(readFileSync(rootManifestPath, 'utf8'))
  rootManifest.pnpm ??= {}
  rootManifest.pnpm.overrides ??= {}
  rootManifest.pnpm.overrides['react-konva'] = REACT_KONVA_COMPAT_VERSION
  writeFileSync(rootManifestPath, `${JSON.stringify(rootManifest, null, 2)}\n`, 'utf8')
  const appManifest = {
    name: 'ems-nextreport-react18-poc',
    version: '0.0.0',
    private: true,
    type: 'module',
    scripts: { build: 'vite build', preview: 'vite preview --host 127.0.0.1 --port 4179 --strictPort' },
    dependencies: {
      '@nextreport/ui-designer': 'workspace:*',
      '@nextreport/engine-core': 'workspace:*',
      '@nextreport/renderer-html': 'workspace:*',
      '@nextreport/renderer-pdf': 'workspace:*',
      react: REACT_VERSION,
      'react-dom': REACT_VERSION,
      puppeteer: '24.40.0',
    },
    devDependencies: { '@vitejs/plugin-react': '4.7.0', vite: '5.4.21' },
  }
  writeFileSync(join(appDir, 'package.json'), `${JSON.stringify(appManifest, null, 2)}\n`, 'utf8')
  writeFileSync(join(appDir, 'index.html'), '<!doctype html><html><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width, initial-scale=1.0"/><title>EMS NextReport POC</title></head><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>\n', 'utf8')
  writeFileSync(join(appDir, 'vite.config.js'), "import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\nexport default defineConfig({ plugins: [react()], server: { host: '127.0.0.1' }, preview: { host: '127.0.0.1' } })\n", 'utf8')
  const fixtureDir = join(ROOT, 'experiments', 'nextreport-poc', 'fixtures')
  const report = JSON.parse(readFileSync(join(fixtureDir, 'report.json'), 'utf8'))
  const data = JSON.parse(readFileSync(join(fixtureDir, 'data.json'), 'utf8'))
  writeFileSync(join(appDir, 'src', 'fixtures.js'), `export const report = ${JSON.stringify(report)};\nexport const sampleData = ${JSON.stringify(data)};\n`, 'utf8')
  writeFileSync(join(appDir, 'src', 'main.jsx'), `import React from 'react'\nimport { createRoot } from 'react-dom/client'\nimport { Designer, useDesignerStore } from '@nextreport/ui-designer'\nimport { report, sampleData } from './fixtures.js'\nuseDesignerStore.getState().setReport(report)\nuseDesignerStore.getState().setSampleData(sampleData)\nwindow.__EMS_NEXTREPORT_POC__ = { react: React.version, initialized: true }\ncreateRoot(document.getElementById('root')).render(<React.StrictMode><Designer /></React.StrictMode>)\n`, 'utf8')
  writeFileSync(join(appDir, 'src', 'render-smoke.mjs'), `import { readFile } from 'node:fs/promises'\nimport { resolve } from 'node:path'\nimport { renderReport, validateReport } from '@nextreport/engine-core'\nimport { renderToHtml } from '@nextreport/renderer-html'\nimport { renderToPdf } from '@nextreport/renderer-pdf'\nconst root = resolve(import.meta.dirname, '../../..')\nconst report = JSON.parse(await readFile(resolve(root, 'experiments/nextreport-poc/fixtures/report.json'), 'utf8'))\nconst data = JSON.parse(await readFile(resolve(root, 'experiments/nextreport-poc/fixtures/data.json'), 'utf8'))\nconst validation = validateReport(report)\nif (!validation.valid) throw new Error('Report schema validation failed: ' + JSON.stringify(validation.errors))\nconst started = Date.now()\nconst ir = renderReport(report, data)\nif (!Array.isArray(ir.pages) || ir.pages.length < 2) throw new Error('Expected a multipage intermediate representation; received ' + (ir.pages?.length ?? 0) + ' pages.')\nconst html = renderToHtml(ir, { pageSize: 'A4', orientation: 'portrait' })\nif (!html.includes('DEMO-INC-0001') || !html.includes('DEMO-INC-0080')) throw new Error('HTML did not contain expected synthetic first/last records.')\nconst pdf = await renderToPdf(html, { format: 'A4' })\nif (!(pdf instanceof Uint8Array) || Buffer.from(pdf).subarray(0, 4).toString() !== '%PDF') throw new Error('PDF renderer did not return a valid PDF byte stream.')\nconst pdfText = Buffer.from(pdf).toString('latin1')\nconst pageObjects = (pdfText.match(/\\/Type\\s*\\/Page(?!s)\\b/g) || []).length\nif (pageObjects > 0 && pageObjects < ir.pages.length) throw new Error('PDF page object count is smaller than the render IR page count.')\nconsole.log(JSON.stringify({ status: 'PASS', pages: ir.pages.length, html_bytes: Buffer.byteLength(html), pdf_bytes: pdf.byteLength, pdf_sha256: (await import('node:crypto')).createHash('sha256').update(pdf).digest('hex'), pdf_page_objects: pageObjects || 'not directly countable', duration_ms: Date.now() - started }, null, 2))\n`, 'utf8')
  writeFileSync(join(appDir, 'src', 'ui-smoke.mjs'), `import puppeteer from 'puppeteer'\nconst browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] })\nconst output = []\ntry {\n const page = await browser.newPage()\n const pageErrors = []\n page.on('pageerror', (error) => pageErrors.push(String(error)))\n for (const viewport of [{name:'desktop',width:1440,height:900},{name:'tablet',width:820,height:1180},{name:'phone',width:390,height:844}]) {\n  await page.setViewport({width:viewport.width,height:viewport.height})\n  await page.goto(process.env.NEXTREPORT_POC_URL || 'http://127.0.0.1:4179', {waitUntil:'networkidle0',timeout:30000})\n  await page.waitForFunction(() => window.__EMS_NEXTREPORT_POC__?.initialized === true, {timeout:15000})\n  const metrics = await page.evaluate(() => ({title:document.title,bodyText:document.body.innerText.slice(0,500),canvasCount:document.querySelectorAll('canvas').length,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,buttonCount:document.querySelectorAll('button').length}))\n  output.push({viewport:viewport.name,...metrics,horizontalOverflow:metrics.scrollWidth>metrics.clientWidth})\n  if (viewport.name === 'desktop') await page.screenshot({path:process.env.NEXTREPORT_POC_SCREENSHOT || '/tmp/ems-nextreport-desktop.png',fullPage:true})\n }\n if (pageErrors.length) throw new Error('Browser page errors: '+pageErrors.join(' | '))\n if (!output[0].canvasCount) throw new Error('Designer mounted but no canvas element was rendered at desktop viewport.')\n console.log(JSON.stringify({status:'PASS',viewports:output,pageErrors},null,2))\n} finally { await browser.close() }\n`, 'utf8')

  stage = await runCommand('react18-harness-install', 'pnpm', ['install', '--no-frozen-lockfile', '--filter', 'ems-nextreport-react18-poc...', '--strict-peer-dependencies=false'], { cwd: REPO_DIR, timeoutMs: 300000 })
  gate(stage.exit_code === 0 ? 'PASS' : 'FAIL', { name: 'React 18.3 Vite workspace install', message: stage.exit_code === 0 ? 'Temporary React 18/Vite harness workspace installed with React-Konva compatibility override.' : 'React 18/Vite workspace install failed or timed out.' })
  if (stage.exit_code !== 0) return

  const browserInstall = await runCommand('install-puppeteer-chrome', 'pnpm', ['--filter', 'ems-nextreport-react18-poc', 'exec', 'puppeteer', 'browsers', 'install', 'chrome'], { cwd: REPO_DIR, timeoutMs: 240000, env: { PUPPETEER_CACHE_DIR: join(OUTPUT_ROOT, 'puppeteer-cache') } })
  gate(browserInstall.exit_code === 0 ? 'PASS' : 'FAIL', { name: 'Pinned Chromium availability', message: browserInstall.exit_code === 0 ? 'Puppeteer Chrome browser installed in the disposable POC cache.' : 'Puppeteer could not install Chrome; browser/PDF rendering cannot be verified.' })
  if (browserInstall.exit_code !== 0) return

  const reactInstall = runSync('verify-react-konva-resolution', 'pnpm', ['--filter', 'ems-nextreport-react18-poc', 'list', 'react', 'react-dom', 'react-konva', '--depth', '5'], { cwd: REPO_DIR, timeoutMs: 30000 })
  result.react_dependency_tree = reactInstall.stdout_tail + reactInstall.stderr_tail
  const versionsMatch = reactInstall.exit_code === 0 && reactInstall.stdout_tail.includes('18.3.1') && reactInstall.stdout_tail.includes(REACT_KONVA_COMPAT_VERSION)
  gate(versionsMatch ? 'PASS' : 'FAIL', { name: 'React-Konva compatibility override', message: versionsMatch ? 'React 18.3.1 and react-konva 18.2.16 are present in the temporary harness dependency tree.' : 'Could not verify the intended React 18/react-konva 18 dependency tree.' })
  if (!versionsMatch) return

  const designerBuild = await runCommand('build-designer-and-react18-app', 'pnpm', ['--filter', '@nextreport/ui-designer...', '--filter', 'ems-nextreport-react18-poc', 'run', 'build'], { cwd: REPO_DIR, timeoutMs: 300000 })
  const pdfBuild = await runCommand('build-pdf-renderer-and-dependencies', 'pnpm', ['--filter', '@nextreport/renderer-pdf...', 'run', 'build'], { cwd: REPO_DIR, timeoutMs: 180000 })
  const harnessBuildPass = designerBuild.exit_code === 0 && pdfBuild.exit_code === 0
  gate(harnessBuildPass ? 'PASS' : 'FAIL', { name: 'React 18 designer and renderer build', message: harnessBuildPass ? 'Designer, renderer packages and Vite harness built successfully.' : 'Designer, renderer or Vite harness build failed.' })
  if (!harnessBuildPass) return

  const preview = spawn('pnpm', ['--filter', 'ems-nextreport-react18-poc', 'run', 'preview'], { cwd: REPO_DIR, env: process.env, detached: process.platform !== 'win32', stdio: 'ignore' })
  let uiSmokeStage
  try {
    let ready = false
    for (let index = 0; index < 40; index += 1) {
      if (preview.exitCode !== null) break
      try { const response = await fetch('http://127.0.0.1:4179'); if (response.ok) { ready = true; break } } catch {}
      await new Promise((resolveWait) => setTimeout(resolveWait, 500))
    }
    if (!ready) {
      gate('FAIL', { name: 'React 18 designer browser smoke', message: 'Vite preview server did not become ready.' })
      return
    }
    uiSmokeStage = await runCommand('designer-desktop-tablet-phone-smoke', 'node', ['src/ui-smoke.mjs'], { cwd: appDir, timeoutMs: 120000, env: { NEXTREPORT_POC_URL: 'http://127.0.0.1:4179', NEXTREPORT_POC_SCREENSHOT: join(OUTPUT_ROOT, 'designer-desktop.png'), PUPPETEER_CACHE_DIR: join(OUTPUT_ROOT, 'puppeteer-cache') } })
    gate(uiSmokeStage.exit_code === 0 ? 'PASS' : 'FAIL', { name: 'React 18 designer browser smoke', message: uiSmokeStage.exit_code === 0 ? 'Designer mounted at desktop/tablet/phone; canvas and page-error checks completed. Inspect responsive overflow metrics.' : 'Designer browser smoke failed or timed out.' })
  } finally {
    try { if (preview.pid && process.platform !== 'win32') process.kill(-preview.pid, 'SIGTERM'); else preview.kill('SIGTERM') } catch {}
  }
  if (uiSmokeStage?.exit_code !== 0) return
  try {
    const marker = uiSmokeStage.stdout_tail.indexOf('{')
    const uiReport = JSON.parse(uiSmokeStage.stdout_tail.slice(marker))
    const overflows = (uiReport.viewports || []).filter((viewport) => viewport.horizontalOverflow)
    const responsiveStatus = overflows.length ? 'WARN' : 'PASS'
    gate(responsiveStatus, { name: 'Responsive viewport overflow scan', message: overflows.length ? `Horizontal overflow detected at: ${overflows.map((item) => item.viewport).join(', ')}. This requires a designer adaptation and blocks production adoption until re-tested.` : 'No horizontal overflow detected at desktop, tablet or phone viewports.' }, false)
  } catch (error) {
    gate('WARN', { name: 'Responsive viewport overflow scan', message: `Could not parse UI viewport diagnostics: ${String(error)}` }, false)
  }

  const renderStage = await runCommand('synthetic-multipage-html-pdf-render', 'node', ['src/render-smoke.mjs'], { cwd: appDir, timeoutMs: 120000, env: { PUPPETEER_CACHE_DIR: join(OUTPUT_ROOT, 'puppeteer-cache') } })
  gate(renderStage.exit_code === 0 ? 'PASS' : 'FAIL', { name: 'Synthetic report HTML/PDF render', message: renderStage.exit_code === 0 ? 'Synthetic multipage report rendered to HTML and PDF with expected records.' : 'Synthetic multipage HTML/PDF renderer test failed or timed out.' })

  result.notes.push('Inspect the UI smoke log for measured phone/tablet overflow. Automated mounting is not a substitute for manual drag/drop, keyboard, accessibility and touch acceptance.')
  result.notes.push('This proof tests the upstream workspace and an ephemeral React-Konva 18 override; it does not yet prove a clean independently published npm install or production deployment packaging.')
}

try {
  await main()
} catch (error) {
  const message = `Runner exception: ${String(error.stack || error)}`
  result.notes.push(message)
  gate('FAIL', { name: 'POC runner integrity', message })
} finally {
  if (result.status !== 'SKIPPED_NOT_EMS0035_CANDIDATE') writeResult()
}
