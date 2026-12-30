import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const engine = join(root, 'engine');
const env = { ...process.env, ORCA_PNPM_GLOBAL_VIRTUAL_STORE: '0', ORCA_BACKGROUND_LAUNCH: '1',
  npm_config_jobs: '2', CARGO_BUILD_JOBS: '2', CMAKE_BUILD_PARALLEL_LEVEL: '2', MAKEFLAGS: '-j2' };
async function run(program, args, cwd = engine, extraEnv = {}) {
  const child = spawn(program, args, { cwd, env: { ...env, ...extraEnv }, stdio: 'inherit' });
  const forward = signal => child.kill(signal);
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, forward);
  const code = await new Promise((done, reject) => { child.once('exit', done); child.once('error', reject); });
  for (const signal of ['SIGINT', 'SIGTERM']) process.off(signal, forward);
  if (code !== 0) throw new Error(`${program} ${args.join(' ')} exited ${code}`);
}
const command = process.argv[2];
if (command === 'setup') {
  await run('corepack', ['pnpm', 'install', '--frozen-lockfile', '--ignore-scripts']);
  await run('corepack', ['pnpm', 'rebuild', 'bun', 'esbuild']);
  await run('corepack', ['pnpm', 'install', '--frozen-lockfile', '--ignore-scripts'], join(engine, 'mobile'));
} else if (command === 'build') {
  await run(process.execPath, ['config/scripts/workspace-package-build/build-workspace-packages.mjs']);
  await run('corepack', ['pnpm', 'run', 'postinstall'], join(engine, 'mobile'));
  await run('corepack', ['pnpm', 'run', 'build:mobile-web']);
  await run('corepack', ['pnpm', 'run', 'build:orcad']);
  // Original server/worker filenames are CommonJS. Make the distribution independent
  // of an enclosing package's module type when relocated under this ESM project.
  await writeFile(join(engine, 'out/orcad/package.json'), JSON.stringify({ private: true, type: 'commonjs' }) + '\n');
} else if (command === 'typecheck') {
  await run('corepack', ['pnpm', 'tc:node']);
  await run('corepack', ['pnpm', 'typecheck:cli']);
} else if (['start', 'cli', 'smoke', 'native-lock'].includes(command)) {
  const hash = (await readFile(join(engine, 'out/orcad/.runtime-node'), 'utf8')).trim();
  const node = join(engine, `out/runtimes/node-${hash}/bin/node`);
  const profile = resolve(process.env.ORCA_SLICE_USER_DATA || join(root, '.local/runtime'));
  await mkdir(profile, { recursive: true });
  if (command === 'start') await run(node, [join(engine, 'out/orcad/orcad.js'), '--port', '0', '--json', ...process.argv.slice(3)], join(engine, 'out/orcad'), { ORCA_USER_DATA: profile });
  if (command === 'cli') await run(node, [join(engine, 'out/orcad/out/cli/index.js'), ...process.argv.slice(3)], engine, { ORCA_USER_DATA: profile });
  if (command === 'smoke') await run(node, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', 'config/scripts/runtime-verification/daemon-lifecycle/runtime-serve-terminal-smoke.mjs', '--target', 'orcad'], engine, { ORCA_SMOKE_PORT_OFFSET: '390' });
  if (command === 'native-lock') {
    await run(node, ['config/scripts/native-build/build-journal-file-lock.mjs']);
    await run(node, ['config/scripts/test-runtime/execution-policy/run-vitest.mjs', 'run', '--config', 'config/vitest.config.ts',
      'src/main/native-chat/agent-session-journal/legacy-retirement/journal-legacy-file-lock.test.ts', '--maxWorkers=2'], engine,
      { ORCA_JOURNAL_NATIVE_LOCK_TEST: '1' });
  }
} else throw new Error('Expected setup, build, typecheck, start, cli, smoke or native-lock');
