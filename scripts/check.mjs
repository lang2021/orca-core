import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir, stat} from 'node:fs/promises';
import {dirname, isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const [major, minor] = process.versions.node.split('.').map(Number);
assert(major > 24 || (major === 24 && minor >= 15), 'Node.js >=24.15 is required');
const read = name => readFile(join(root, name), 'utf8');
const json = async name => JSON.parse(await read(name));
const hash = async path => createHash('sha256').update(await readFile(path)).digest('hex');
const exists = async path => stat(path).then(() => true, () => false);
const provenance = await json('research/provenance.json');
const pkg = await json('package.json');
assert.equal(pkg.version, (await read('VERSION')).trim());
assert.equal(pkg.private, true);
assert.equal(pkg.license, 'MIT');
assert((await read('LICENSE')).includes('Permission is hereby granted, free of charge'));
assert.equal(pkg.type, 'module');
assert.equal(provenance.files.length, 2, 'Preserve the original concurrency leaves');
assert.match(provenance.donor_commit, /^[0-9a-f]{40}$/);
for (const file of provenance.files) {
  assert.equal(file.donor_commit, provenance.donor_commit);
  assert.equal(file.modification, 'unchanged');
  assert.equal(file.license, 'MIT');
  assert.equal(await hash(join(root, file.path)), file.sha256, `Imported source changed: ${file.path}`);
  assert.equal(await hash(join(root, file.notice)), provenance.notice_sha256);
}
const notice = await read('licenses/ORCA-MIT.txt');
assert(notice.includes('MIT License') && notice.includes('2026 Lovecast Inc.'));
const imported = await json(provenance.engine_manifest);
assert.equal(imported.donor_commit, provenance.donor_commit);
assert(imported.files.length > 30000, 'Original host/build closure unexpectedly shrank');
const importedPaths = new Set();
for (const file of imported.files) {
  assert(file.path.startsWith('engine/') && !file.path.includes('/../'));
  assert(!importedPaths.has(file.path)); importedPaths.add(file.path);
  assert.equal(await hash(join(root, file.path)), file.sha256, `Extracted file drift: ${file.path}`);
  if (file.modification === 'unchanged') assert.equal(file.sha256, file.donor_sha256);
  else assert.equal(file.path, 'engine/config/scripts/test-runtime/sqlite-admission/vitest-node-runtime-files.mjs');
}
const closure = await json('research/extraction/source-closure.json');
assert.deepEqual(closure.unresolved, []);
for (const path of Object.keys(closure.files)) assert(importedPaths.has(`engine/${path}`), `Untracked closure member: ${path}`);
const runtime = await json('research/extraction/runtime-closure.json');
assert.equal(Object.keys(runtime.child_entries).length, 33);
for (const site of runtime.dynamic_sites) assert(site.classification && site.classification !== 'UNCLASSIFIED');

// This intentionally narrow bootstrap barrier is not a compiler or whole-program graph.
const allowed = new Set(provenance.files.map(file => file.path.split('/').at(-1)).concat('index.ts'));
for (const name of await readdir(join(root, 'src/concurrency'))) {
  assert(allowed.has(name), `Update the extraction boundary before adding ${name}`);
  const text = await read(`src/concurrency/${name}`);
  for (const match of text.matchAll(/\b(?:from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)) {
    assert(match[1].startsWith('./') && allowed.has(match[1].slice(2)), `Unexpected leaf dependency: ${match[1]}`);
  }
}

const features = await json('research/capabilities.json');
assert(features.length >= 20);
assert.equal(new Set(features.map(f => f.id)).size, features.length);
for (const feature of features) {
  assert(feature.name && feature.name_zh && feature.verification && feature.verification_zh);
  if (feature.entry !== 'none') assert(await exists(join(root, feature.entry)));
}
const documents = [];
for (const directory of ['', 'docs']) {
  for (const name of await readdir(join(root, directory))) {
    if (name.endsWith('.md')) documents.push(join(directory, name));
  }
}
let pairs = 0;
for (const document of documents.filter(name => !name.endsWith('.zh-CN.md'))) {
  const chinese = document.replace(/\.md$/, '.zh-CN.md');
  assert(documents.includes(chinese), `Missing Chinese review: ${document}`);
  const en = await read(document);
  const zh = await read(chinese);
  const sections = text => [...text.matchAll(/^##\s+(\d+)\./gm)].map(m => m[1]);
  assert.deepEqual(sections(en), sections(zh), `Numbered sections differ: ${document}`);
  assert(en.includes('English') && zh.includes('中文审核版'));
  pairs++;
}
for (const document of documents) {
  const text = await read(document);
  assert(!/\/Users\/|[A-Z]:\\Users\\|~\/My_Digital_Vault|chatgpt\.com\/space\//.test(text), `Nonportable private reference: ${document}`);
  assert.equal((text.match(/^```/gm) ?? []).length % 2, 0, `Unbalanced fence: ${document}`);
  for (const match of text.matchAll(/\[[^\]]*\]\((<[^>]+>|[^)\s]+)\)/g)) {
    const target = decodeURIComponent(match[1].replace(/^<|>$/g, '')).split('#')[0];
    if (!target || isAbsolute(target) || /^[A-Za-z][\w+.-]*:/.test(target)) continue;
    assert(await exists(resolve(root, dirname(document), target)), `Missing link: ${document} -> ${target}`);
  }
}
const sourceList = await json('research/sources.json');
assert.equal(sourceList.baseline, provenance.donor_commit);
assert.equal(sourceList.sources.length, 5);
for (const source of sourceList.sources) {
  for (const language of ['en', 'zh']) {
    assert(!isAbsolute(source[language]) && !source[language].split('/').includes('..'), 'Research references must be relative');
  }
}
for (const path of ['research/provenance.json', 'research/sources.json', 'research/extraction/baseline.json']) {
  assert(!/\/Users\/|chatgpt\.com\/space\//.test(await read(path)), `Private reference: ${path}`);
}
const tracked = execFileSync('git', ['ls-files', '-z'], {cwd: root, encoding: 'utf8', maxBuffer: 32e6}).split('\0').filter(Boolean);
for (const path of tracked) {
  assert(!/(^|\/)(?:\.local|node_modules|\.env|\.ssh)(?:\/|$)/.test(path), `Private/build data tracked: ${path}`);
}
if (process.argv.includes('--research')) {
  const researchRoot = process.env.ORCA_RESEARCH_ROOT;
  assert(researchRoot, 'Optional external research verification requires ORCA_RESEARCH_ROOT; see docs/RESEARCH_INDEX.md');
  for (const source of sourceList.sources) {
    for (const language of ['en', 'zh']) {
      assert.equal(await hash(resolve(researchRoot, source[language])), source[`sha256_${language}`], `Research changed: ${source.id}/${language}`);
    }
  }
}
console.log(JSON.stringify({status: 'PASS', scope: 'extraction provenance, source closure membership, leaf boundary, bilingual structure and links; build/runtime checks are separate', importedFiles: imported.files.length + provenance.files.length, documentPairs: pairs, researchHashesChecked: process.argv.includes('--research') ? 10 : 0}));
