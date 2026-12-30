import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, lstatSync, readFileSync, readdirSync, writeFileSync, realpathSync } from 'node:fs';
import { join, resolve, relative } from 'node:path';
import { ORCAD_CHILD_ENTRY_POINTS } from '../engine/config/scripts/orcad-distribution/server-bundle/orcad-entry-build.mjs';

const root = resolve(import.meta.dirname, '..');
const engine = join(root, 'engine');
const donor = process.argv[2];
if (!donor) throw new Error('Supply the pinned read-only donor');
const git = args => execFileSync('git', args, { cwd: donor, encoding: 'utf8', maxBuffer: 64e6 });
const baseline = JSON.parse(readFileSync(join(root, 'research/extraction/baseline.json')));
if (git(['rev-parse', 'HEAD']).trim() !== baseline.commit) throw new Error('Donor HEAD drift');
if (git(['status', '--porcelain']).trim()) throw new Error('Donor no longer clean');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const copied = [];
for (const path of git(['ls-files', '-z']).split('\0').filter(Boolean).sort()) {
  const target = join(engine, path);
  if (!existsSync(target) || !lstatSync(target).isFile()) continue;
  const original = readFileSync(join(donor, path)), actual = readFileSync(target);
  const category = path.startsWith('src/main/bots/') ? 'bot-domain'
    : path.startsWith('src/main/runtime/orchestration/') ? 'orchestration-domain'
    : path.startsWith('src/main/native-chat/') || path.startsWith('src/main/runtime/agent-session/') ? 'agent-session-domain'
    : path.startsWith('mobile/') ? 'original-mobile-build-context'
    : /\.(test|test-support|test-fixture)\./.test(path) ? 'retained-host-test-context'
    : /^(config|native|resources|skills)\//.test(path) || !path.startsWith('src/') ? 'original-build-resource-context'
    : 'retained-host-and-shared-infrastructure';
  copied.push({ path: `engine/${path}`, donor_path: path, donor_sha256: sha(original),
    sha256: sha(actual), bytes: actual.length, modification: original.equals(actual) ? 'unchanged' : 'adapted', category });
}
const require = createRequire(join(engine, 'package.json'));
const { parseAllDocuments } = require('yaml');
const dependencies = {};
for (const path of ['pnpm-lock.yaml', 'mobile/pnpm-lock.yaml']) {
  const bytes = readFileSync(join(engine, path));
  const documents = parseAllDocuments(bytes.toString());
  for (const doc of documents) if (doc.errors.length) throw doc.errors[0];
  dependencies[path] = { sha256: sha(bytes), documents: documents.map(doc => doc.toJS()) };
}
const artifacts = [];
function walk(base, folder = '') {
  for (const name of readdirSync(join(base, folder)).sort()) {
    const path = join(folder, name), full = join(base, path), stat = lstatSync(full);
    if (stat.isSymbolicLink()) {
      const target = realpathSync(full);
      if (!target.startsWith(base + '/')) throw new Error(`Package escapes its directory: ${path}`);
      artifacts.push({ path, kind: 'symlink', target: relative(base, target) });
    } else if (stat.isDirectory()) walk(base, path);
    else artifacts.push({ path, bytes: stat.size, sha256: sha(readFileSync(full)) });
  }
}
walk(join(engine, 'out/orcad'));
const closure = JSON.parse(readFileSync(join(root, 'research/extraction/source-closure.json')));
const dynamic = closure.nonliteral_sites.map(site => {
  const classification = site.from.endsWith('.test.ts') ? 'original-test-generated-or-local-module'
    : site.from.includes('codex-history-import-plan') ? 'local-function-named-require-not-module-loading'
    : site.from.includes('plugin-editor-check') ? 'staged-resources/plugins/declarative/orca-test-hooks.mjs'
    : site.from.endsWith('launcher.cjs') ? 'original-staged-orcad-boot.js'
    : site.from.includes('plugin-host-runtime') ? 'user-installed-plugin-entry-original-extension-contract'
    : site.from.includes('/speech/') ? 'optional-user-installed-speech-backend-original-download-contract'
    : 'UNCLASSIFIED';
  if (classification === 'UNCLASSIFIED') throw new Error(`Classify ${site.from}`);
  return { ...site, classification };
});
const provenance = JSON.parse(readFileSync(join(root, 'research/provenance.json')));
provenance.scope = 'Original concurrency leaves plus complete Bot vertical slice on the original orcad host; per-file imports are in research/extraction/imported-files.json.';
provenance.engine_manifest = 'research/extraction/imported-files.json';
writeFileSync(join(root, 'research/provenance.json'), JSON.stringify(provenance, null, 2) + '\n');
writeFileSync(join(root, 'research/extraction/imported-files.json'), JSON.stringify({ donor_commit: baseline.commit,
  donor_version: baseline.version, license: 'MIT; retain engine/LICENSE and vendored notices; third-party packages retain their own licenses',
  notice: 'licenses/ORCA-MIT.txt', files: copied }, null, 2) + '\n');
writeFileSync(join(root, 'research/extraction/dependency-lock-closure.json'), JSON.stringify(dependencies, null, 2) + '\n');
writeFileSync(join(root, 'research/extraction/runtime-closure.json'), JSON.stringify({
  donor_commit: baseline.commit, host: 'original orcad Node distribution', child_entries: ORCAD_CHILD_ENTRY_POINTS,
  literal_unresolved: closure.unresolved, dynamic_sites: dynamic, static_resources: closure.static_resources,
  extension_boundary: 'User-installed Agent CLIs, plugins, speech models/backends and authenticated external services remain original runtime prerequisites, not source files to reconstruct.',
  artifacts, node_runtime_sha256: readFileSync(join(engine, 'out/orcad/.runtime-node'), 'utf8').trim(),
  package_version: readFileSync(join(engine, 'out/orcad/.version'), 'utf8').trim()
}, null, 2) + '\n');
writeFileSync(join(root, '.local/imported-paths.nul'), copied.map(f => f.path).join('\0') + '\0');
console.log(JSON.stringify({ copiedFiles: copied.length, adapted: copied.filter(f => f.modification !== 'unchanged').map(f => f.path),
  sourceGraph: Object.keys(closure.files).length, childEntries: Object.keys(ORCAD_CHILD_ENTRY_POINTS).length,
  artifacts: artifacts.length, unresolved: closure.unresolved.length }));
