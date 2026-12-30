import ts from '../engine/node_modules/typescript-api/lib/typescript.js';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs';
import {dirname, extname, join, relative, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const donor = process.argv[2];
if (!donor) throw new Error('Supply the pinned read-only donor path');
const engine = join(root, 'engine');
const expected = '2449fc8b384324884618e0e44ce8f85995a8d721';
const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: donor, encoding: 'utf8'}).trim();
if (head !== expected) throw new Error(`Donor drift: ${head}`);
const files = new Set(execFileSync('git', ['ls-files', '-z'], {cwd: donor, maxBuffer: 32e6, encoding: 'utf8'}).split('\0').filter(Boolean));
const prefixes = ['src/main/bots/', 'src/main/runtime/orchestration/', 'src/main/runtime/agent-session/', 'src/main/native-chat/'];
const entries = ['src/main/orcad/main.ts', 'src/cli/index.ts'];
const queue = [...files].filter(f => prefixes.some(p => f.startsWith(p)) && /\.[cm]?[jt]sx?$/.test(f)).concat(entries);
const seeds = [...queue];
// The retained host's original type-check project includes all main/CLI sources and tests.
// Traverse their imports as verification/build context, without altering that project's scope.
for (const file of files) {
  if ((file.startsWith('src/main/') || file.startsWith('src/cli/')) && /\.[cm]?[jt]sx?$/.test(file) && !queue.includes(file)) queue.push(file);
}
const nodes = {}, external = new Set(), unresolved = [], dynamic = [], resources = [];
const options = {module: ts.ModuleKind.Preserve, moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true, customConditions: ['orca-source'], target: ts.ScriptTarget.ESNext};
const host = {
  ...ts.sys,
  fileExists(path) { return existsSync(path) || (path.startsWith(engine + '/') && existsSync(join(donor, relative(engine, path)))); },
  readFile(path) { const p = existsSync(path) ? path : join(donor, relative(engine, path)); try { return readFileSync(p, 'utf8'); } catch { return undefined; } },
};
const cache = ts.createModuleResolutionCache(engine, p => p, options);
const fileCache = new Map();
function localCandidate(path) {
  if (fileCache.has(path)) return fileCache.get(path);
  const suffixes = ['', '.ts', '.tsx', '.mts', '.cts', '.js', '.mjs', '.cjs', '.json', '/index.ts', '/index.tsx', '/index.js'];
  const bases = [path, ...(/\.[mc]?js$/.test(path) ? [path.replace(/\.[mc]?js$/, '.ts'), path.replace(/\.[mc]?js$/, '.tsx')] : [])];
  const result = bases.flatMap(p => suffixes.map(s => p + s)).find(p => files.has(relative(donor, p)));
  fileCache.set(path, result); return result;
}
function resolveImport(spec, from) {
  spec = spec.split('?')[0].split('#')[0] || spec;
  let target;
  if (spec.startsWith('.')) target = localCandidate(resolve(donor, dirname(from), spec));
  else if (spec.startsWith('#shared/')) target = localCandidate(join(donor, 'src/shared', spec.slice(8)));
  else if (spec.startsWith('@/')) target = localCandidate(join(donor, 'src/renderer/src', spec.slice(2)));
  if (target) return relative(donor, target);
  const result = ts.resolveModuleName(spec, join(engine, from), options, host, cache).resolvedModule;
  if (result) {
    const rel = relative(engine, result.resolvedFileName);
    if (!rel.startsWith('..') && !rel.includes('node_modules/') && files.has(rel)) return rel;
    if (result.isExternalLibraryImport || rel.includes('node_modules/')) { external.add(spec); return null; }
  }
  if (!spec.startsWith('.') && !spec.startsWith('#') && !spec.startsWith('@/')) { external.add(spec); return null; }
  unresolved.push({from, spec}); return null;
}
while (queue.length) {
  const file = queue.shift();
  if (nodes[file]) continue;
  const original = join(donor, file);
  if (!files.has(file) || !existsSync(original)) throw new Error(`Untracked source: ${file}`);
  const bytes = readFileSync(original), source = bytes.toString('utf8'), edges = [], imports = [];
  const dest = join(engine, file); mkdirSync(dirname(dest), {recursive: true});
  if (!existsSync(dest)) copyFileSync(original, dest);
  const kind = /tsx$/.test(file) ? ts.ScriptKind.TSX : /jsx$/.test(file) ? ts.ScriptKind.JSX : /\.[mc]?js$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  function visit(node) {
    let literal;
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteralLike(node.moduleSpecifier)) literal = node.moduleSpecifier;
    if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference) && ts.isStringLiteralLike(node.moduleReference.expression)) literal = node.moduleReference.expression;
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      const arg = node.arguments[0];
      if (arg && ts.isStringLiteralLike(arg)) literal = arg;
      else dynamic.push({from: file, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1, expression: node.getText(ast).slice(0, 220)});
    }
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'URL' && node.arguments?.[0] && ts.isStringLiteralLike(node.arguments[0])) {
      const spec = node.arguments[0].text;
      if (spec.startsWith('.')) {
        const target = localCandidate(resolve(donor, dirname(file), spec));
        resources.push({from: file, spec, target: target ? relative(donor, target) : null});
        if (target) { const rel = relative(donor, target); if (/\.[cm]?[jt]sx?$/.test(rel)) edges.push(rel); else { const output = join(engine, rel); mkdirSync(dirname(output), {recursive: true}); if (!existsSync(output)) copyFileSync(target, output); } }
      }
    }
    if (literal) {
      const spec = literal.text, target = resolveImport(spec, file);
      imports.push({specifier: spec, target}); if (target) edges.push(target);
    }
    ts.forEachChild(node, visit);
  }
  if (/\.[cm]?[jt]sx?$/.test(file)) visit(ast);
  nodes[file] = {sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, imports, edges: [...new Set(edges)]};
  queue.push(...nodes[file].edges.filter(f => !nodes[f]));
}
const out = join(root, 'research/extraction'); mkdirSync(out, {recursive: true});
writeFileSync(join(out, 'source-closure.json'), JSON.stringify({donor_commit: head, method: 'Uncapped TypeScript AST traversal of Bot/orchestration/session domain seeds and original runtime/CLI entries, including type imports, literal dynamic imports and static URL resources. External dependency graph is pinned by the original lockfile. Nonliteral and process/resource registrations require the separate runtime/build manifest and execution evidence; this graph alone is not full runtime closure proof.', seeds, files: nodes, external_specifiers: [...external].sort(), unresolved, nonliteral_sites: dynamic, static_resources: resources}, null, 2) + '\n');
console.log(JSON.stringify({files: Object.keys(nodes).length, seeds: seeds.length, external: external.size, unresolved: unresolved.length, nonliteral: dynamic.length, resources: resources.length}));
