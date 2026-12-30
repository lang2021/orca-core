import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir, stat} from 'node:fs/promises';
import {dirname, isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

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
assert.equal(pkg.type, 'module');
assert.equal(provenance.files.length, 2, 'Bootstrap has exactly two imported leaves');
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
assert.deepEqual(features.map(f => f.id), Array.from({length: 8}, (_, i) => `C0${i + 1}`));
assert.equal(features.filter(f => f.status === 'verified-leaf').length, 2);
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
if (process.argv.includes('--research')) {
  for (const source of sourceList.sources) {
    for (const language of ['en', 'zh']) {
      assert.equal(await hash(source[language]), source[`sha256_${language}`], `Research changed: ${source.id}/${language}`);
    }
  }
}
console.log(JSON.stringify({status: 'PASS', scope: 'bootstrap provenance, leaf boundary, bilingual structure and links; no type check or native runtime acceptance', importedFiles: provenance.files.length, documentPairs: pairs, researchHashesChecked: process.argv.includes('--research') ? 10 : 0}));
