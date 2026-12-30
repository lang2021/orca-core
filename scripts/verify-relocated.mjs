import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { startHost, engine, root } from './runtime-host.mjs';

const parent = await mkdtemp(join(root, '.local/relocated-'));
const distribution = join(parent, 'orcad');
await cp(join(engine, 'out/orcad'), distribution, { recursive: true });
await writeFile(join(distribution, 'package.json'), JSON.stringify({ private: true, type: 'commonjs' }) + '\n');
const hash = (await readFile(join(distribution, '.runtime-node'), 'utf8')).trim();
await mkdir(join(parent, 'runtimes'), { recursive: true });
await cp(join(engine, `out/runtimes/node-${hash}`), join(parent, `runtimes/node-${hash}`), { recursive: true });
let host;
const report = { success: false, startedAt: new Date().toISOString(), distribution };
try {
  host = await startHost(undefined, distribution);
  assert.equal((await host.rpc('bots.list')).bots.length, 0);
  const { bot } = await host.ownerRpc('bots.create', { name: 'Relocated slice', agent: 'codex', takingOver: true });
  const nonce = randomUUID();
  await writeFile(join(host.profile, 'bots', bot.folder, 'nonce.txt'), nonce);
  const { sessionId } = await host.ownerRpc('bots.session.start', { botId: bot.id });
  const sent = await host.rpc('agent.send', { id: sessionId, text: 'Read nonce.txt from your home using a tool. Reply only with its exact value. No other operations.' }, 60000);
  assert.equal(sent.status, 'accepted');
  const waited = await host.rpc('agent.wait', { requestId: sent.receipt.requestId, timeoutMs: 240000 }, 250000);
  assert.equal(waited.status, 'done'); assert.equal(waited.outcome, 'success');
  const read = await host.rpc('agent.read', { id: sessionId, limit: 20 });
  assert(read.entries.some(e => e.kind === 'tool' && e.state === 'completed'));
  assert(read.entries.some(e => e.kind === 'message' && e.role === 'assistant' && e.text.includes(nonce)));
  const profile = host.profile;
  await host.stop(); host = await startHost(profile, distribution);
  assert((await host.rpc('bots.list')).bots.some(b => b.id === bot.id));
  report.success = true;
  report.checks = ['copied original distribution and pinned Node', 'runtime cwd outside engine',
    'owner pairing and Bot creation', 'real native Agent file/tool round trip', 'restart persistence'];
  console.log('PASS relocated standalone distribution with real native Bot execution');
} catch (error) { report.failure = String(error.stack ?? error); console.error(report.failure); process.exitCode = 1; }
finally {
  await host?.stop();
  report.finishedAt = new Date().toISOString();
  await writeFile(join(root, '.local/relocation-results.json'), JSON.stringify(report, null, 2) + '\n');
}
