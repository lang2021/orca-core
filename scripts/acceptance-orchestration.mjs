import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { startHost, root, engine } from './runtime-host.mjs';

const prior = JSON.parse(await readFile(join(root, '.local/bot-acceptance-results.json'), 'utf8'));
assert(prior.success, 'Run live Bot acceptance first');
let host;
const report = { cases: [], success: false, startedAt: new Date().toISOString() };
try {
  host = await startHost(prior.profile);
  const bots = (await host.rpc('bots.list')).bots;
  const created = await host.ownerRpc('bots.groups.create', {
    name: `Slice group ${randomUUID().slice(0, 6)}`, botIds: bots.map(b => b.id),
    openTab: false, clientWriteId: randomUUID()
  });
  const group = created.group;
  const updated = await host.ownerRpc('bots.groups.update', {
    groupId: group.id, revision: group.revision, replyMode: { kind: 'all' }
  });
  const revision = updated.group.revision;
  const nonce = randomUUID();
  const messageId = randomUUID();
  const params = { groupId: group.id, revision, messageId,
    text: `Standalone group acceptance. Reply with your bot name and exactly this tag: ${nonce}. Do not use tools, delegate, or modify files.` };
  const sent = await host.ownerRpc('bots.groups.send', params);
  assert.equal(sent.message.turns.length, 2, 'Group all mode must admit both members');
  let room;
  for (let i = 0; i < 160; i++) {
    room = await host.ownerRpc('bots.groups.read', { groupId: group.id, includeReplies: true });
    const message = room.messages.find(m => m.id === messageId);
    if (message?.turns.length === 2 && message.turns.every(t => t.outcome === 'success' && JSON.stringify(t.reply).includes(nonce))) break;
    await delay(1500);
  }
  const message = room.messages.find(m => m.id === messageId);
  assert(message?.turns.every(t => t.outcome === 'success' && JSON.stringify(t.reply).includes(nonce)), 'Both room members must finish with the tag');
  report.cases.push({ name: 'Group all-mode routing, two native member turns and persisted results', status: 'passed', groupId: group.id });
  console.log('PASS Group all-mode routing and results');
  const session = prior.cases.find(c => c.name.startsWith('codex: real model')).sessionId;
  const codex = bots.find(b => b.agent === 'codex');
  const home = join(host.profile, 'bots', codex.folder);
  const workerNonce = `worker-${randomUUID()}`;
  await writeFile(join(home, 'worker-input.txt'), workerNonce);
  const hash = (await readFile(join(engine, 'out/orcad/.runtime-node'), 'utf8')).trim();
  const node = resolve(engine, `out/runtimes/node-${hash}/bin/node`);
  const cli = join(engine, 'out/orcad/out/cli/index.js');
  const prompt = `Run one isolated Orca delegation acceptance. The exact Orca CLI prefix is ${JSON.stringify(node)} ${JSON.stringify(cli)}. Use that prefix for every Orca command; load its orchestration guide. Start exactly ONE Codex worker with --environment local --worktree current. Its task: read ${join(home, 'worker-input.txt')} using a tool, then report the exact value with the original worker_done protocol. You must delegate this read; do not read the file yourself. No Git operations, outside messaging, or source changes. End your turn after placing the worker as the guide instructs; let Orca wake you with its result. On receiving the successful worker result, reply DELEGATION-PASS and the exact returned value. Do not blindly retry any failed or unknown start.`;
  const send = await host.rpc('agent.send', { id: session, text: prompt }, 60000);
  assert.equal(send.status, 'accepted');
  let read;
  for (let i = 0; i < 200; i++) {
    read = await host.rpc('agent.read', { id: session, limit: 100 });
    const answers = read.entries.filter(e => e.kind === 'message' && e.role === 'assistant').map(e => e.text).join('\n');
    if (answers.includes('DELEGATION-PASS') && answers.includes(workerNonce)) break;
    await delay(1500);
  }
  await writeFile(join(host.profile, 'delegation-turn.json'), JSON.stringify(read, null, 2));
  const answers = read.entries.filter(e => e.kind === 'message' && e.role === 'assistant').map(e => e.text).join('\n');
  assert(answers.includes('DELEGATION-PASS') && answers.includes(workerNonce), 'Coordinator did not return the real worker result');
  const dbEvidence = JSON.parse(execFileSync(node, [join(root, 'scripts/verify-orchestration-db.mjs'), host.profile, workerNonce], { encoding: 'utf8' }));
  assert.notEqual(dbEvidence.workerSessionId, session);
  const workerRead = await host.rpc('agent.read', { id: dbEvidence.workerSessionId, limit: 100 });
  assert(workerRead.entries.some(e => e.kind === 'tool' && e.state === 'completed'));
  // Public agent.read projects tool names/states, not tool payloads. The exact value is
  // checked in the durable worker report above; native response tails may be stopped after worker_done.
  report.dbEvidence = dbEvidence;
  report.cases.push({ name: 'Real worker journal, settled Task/Dispatch/Worker, delivered worker_done and durable receipts', status: 'passed' });
  report.cases.push({ name: 'Coordinator returned fresh worker file result', status: 'passed', sessionId: session });
  console.log('PASS Coordinator received fresh worker result');
  const profile = host.profile;
  await host.stop(); host = await startHost(profile);
  const persisted = await host.ownerRpc('bots.groups.read', { groupId: group.id, includeReplies: true });
  const saved = persisted.messages.find(m => m.id === messageId);
  assert(saved?.turns.length === 2 && saved.turns.every(t => JSON.stringify(t.reply).includes(nonce)));
  report.cases.push({ name: 'Group results survive host restart', status: 'passed' });
  report.success = true;
} catch (error) {
  report.failure = String(error.stack ?? error);
  console.error(report.failure);
  process.exitCode = 1;
} finally {
  await host?.stop();
  report.finishedAt = new Date().toISOString();
  await writeFile(join(root, '.local/orchestration-acceptance-results.json'), JSON.stringify(report, null, 2) + '\n');
}
