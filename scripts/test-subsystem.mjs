import { spawn } from 'node:child_process';
import { readdir, readFile, mkdir, open, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const engine = join(root, 'engine');
const dirs = [ 'src/main/bots', 'src/main/runtime/orchestration', 'src/main/native-chat',
  'src/main/runtime/agent-session', 'src/main/runtime/rpc/methods/bots',
  'src/main/runtime/rpc/methods/agent-conversations' ];
const files = [];
for (const dir of dirs) {
  for (const file of await readdir(join(engine, dir), { recursive: true })) {
    if (file.endsWith('.test.ts') && !file.includes('.performance.')) files.push(`${dir}/${file}`);
  }
}
files.sort();
if (files.length < 446) throw new Error('Subsystem test selection unexpectedly shrank');
await mkdir(join(root, '.local'), { recursive: true });
await writeFile(join(root, '.local/subsystem-test-files.json'), JSON.stringify(files, null, 2));
const hash = (await readFile(join(engine, 'out/orcad/.runtime-node'), 'utf8')).trim();
const node = join(engine, `out/runtimes/node-${hash}/bin/node`);
const log = await open(join(root, '.local/subsystem-tests.log'), 'w');
const child = spawn(node, ['config/scripts/test-runtime/execution-policy/run-vitest.mjs', 'run',
  '--config', 'config/vitest.config.ts', ...files, '--maxWorkers=2', '--reporter=json',
  '--outputFile=../.local/subsystem-results.json'], {
  cwd: engine, env: { ...process.env, ORCA_PNPM_GLOBAL_VIRTUAL_STORE: '0', ORCA_BACKGROUND_LAUNCH: '1' },
  stdio: ['ignore', log.fd, log.fd]
});
const deadline = setTimeout(() => child.kill('SIGTERM'), 20 * 60_000);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => child.kill(signal));
const code = await new Promise((done, reject) => { child.once('exit', done); child.once('error', reject); });
clearTimeout(deadline);
await log.close();
const result = JSON.parse(await readFile(join(root, '.local/subsystem-results.json'), 'utf8'));
const summary = { selectedFiles: files.length, executedFiles: result.testResults.length,
  total: result.numTotalTests, passed: result.numPassedTests, failed: result.numFailedTests,
  skipped: result.numPendingTests, success: result.success, exitCode: code };
console.log(JSON.stringify(summary));
if (code !== 0 || !result.success || result.testResults.length !== files.length) process.exitCode = 1;
