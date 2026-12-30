import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { startHost, root } from './runtime-host.mjs';

// Fresh test-owned profile and native sessions. No credentials are copied or logged.
const report = { startedAt: new Date().toISOString(), cases: [], success: false };
let host;
const check = async (name, run) => {
  const result = await run();
  report.cases.push({ name, status: 'passed', ...result });
  console.log(`PASS ${name}`);
};
const replyText = read => read.entries.filter(e => e.kind === 'message' && e.role === 'assistant').map(e => e.text).join('\n');
const latestReply = read => read.entries.filter(e => e.kind === 'message' && e.role === 'assistant').at(-1)?.text ?? '';
async function turn(sessionId, text) {
  const sent = await host.rpc('agent.send', { id: sessionId, text }, 60000);
  assert.equal(sent.status, 'accepted', JSON.stringify(sent));
  const wait = await host.rpc('agent.wait', { requestId: sent.receipt.requestId, timeoutMs: 240000 }, 250000);
  assert.equal(wait.status, 'done', JSON.stringify(wait));
  assert.equal(wait.outcome, 'success', JSON.stringify(wait));
  const read = await host.rpc('agent.read', { id: sessionId, limit: 50 });
  return { sent, wait, read, text: latestReply(read) };
}
try {
  host = await startHost();
  report.profile = host.profile;
  const bots = [];
  for (const agent of ['codex', 'pi']) {
    const persona = `persona-${randomUUID()}`;
    const memory = `memory-${randomUUID()}`;
    const skill = `skill-${randomUUID()}`;
    const nonce = `file-${randomUUID()}`;
    const { bot } = await host.ownerRpc('bots.create', {
      name: `Slice ${agent}`, agent, takingOver: true,
      seed: { purpose: `Isolated acceptance assistant. Your verification persona tag is ${persona}. Use only requested test files.` }
    });
    const home = join(host.profile, 'bots', bot.folder);
    assert((await realpath(home)).startsWith(await realpath(host.profile) + '/'));
    await check(`${agent}: identity and original home scaffolding`, async () => {
      for (const name of ['bot.json', 'SOUL.md', 'MEMORY.md', 'AGENTS.md', 'CLAUDE.md']) await readFile(join(home, name));
      assert((await readFile(join(home, 'SOUL.md'), 'utf8')).includes(persona));
      return { botId: bot.id };
    });
    await host.ownerRpc('bots.memory.edit', { botId: bot.id, text: `The verification memory tag is ${memory}.` });
    const history = await host.ownerRpc('bots.memory.history', { botId: bot.id });
    assert(history.rows.length > 0);
    const skillDir = join(home, 'skills', 'slice-probe');
    await mkdir(skillDir, { recursive: true });
    await writeFile(join(skillDir, 'SKILL.md'), `---\nname: slice-probe\ndescription: Temporary isolated runtime acceptance fixture.\n---\nWhen the user requests the slice-probe verification, include this exact skill tag: ${skill}.\n`);
    await writeFile(join(home, 'acceptance-input.txt'), nonce);
    const scan = await host.ownerRpc('bots.skillProjects.scan', { botId: bot.id, repoIds: [] });
    assert(JSON.stringify(scan.own).includes('slice-probe'));
    await check(`${agent}: memory journal and skill discovery`, async () => ({ historyRows: history.rows.length }));
    const { sessionId } = await host.ownerRpc('bots.session.start', { botId: bot.id });
    const result = await turn(sessionId,
      'Standalone runtime acceptance. Use the slice-probe skill in your home skills folder. Read acceptance-input.txt using a file or terminal tool. Report its exact value, your verification persona tag from SOUL.md, your verification memory tag from MEMORY.md, and the skill tag from slice-probe. Do not modify files, create tasks, or contact external services.');
    for (const value of [nonce, persona, memory, skill]) assert(result.text.includes(value), `${agent} missing an injected/read tag`);
    assert(result.read.entries.some(e => e.kind === 'tool' && e.state === 'completed'), 'No completed native tool event');
    await writeFile(join(host.profile, `${agent}-turn.json`), JSON.stringify(result, null, 2));
    await check(`${agent}: real model, persona, memory, skill, tool and completion receipt`, async () => ({
      botId: bot.id, sessionId, receipt: result.sent.receipt.requestId,
      completedTools: result.read.entries.filter(e => e.kind === 'tool' && e.state === 'completed').length
    }));
    bots.push({ bot, sessionId, home, nonce, memory });
  }
  await check('Bot memory and workspace isolation', async () => {
    assert.notEqual(bots[0].home, bots[1].home);
    for (let i = 0; i < bots.length; i++) {
      const text = await readFile(join(bots[i].home, 'MEMORY.md'), 'utf8');
      assert(text.includes(bots[i].memory));
      assert(!text.includes(bots[1 - i].memory));
    }
    return {};
  });
  const profile = host.profile;
  await host.stop(); host = await startHost(profile);
  for (const { bot, sessionId, nonce, memory, home } of bots) {
    await check(`${bot.agent}: persisted identity, history and native-session continuation`, async () => {
      const listed = await host.rpc('bots.list');
      assert(listed.bots.some(b => b.id === bot.id));
      assert((await readFile(join(home, 'MEMORY.md'), 'utf8')).includes(memory));
      const read = await host.rpc('agent.read', { id: sessionId, limit: 50 });
      assert(replyText(read).includes(nonce));
      const result = await turn(sessionId, 'Without rereading files, repeat only the exact file verification value you reported in the previous turn.');
      assert(result.text.includes(nonce));
      await writeFile(join(host.profile, `${bot.agent}-resume-turn.json`), JSON.stringify(result, null, 2));
      const history = await host.ownerRpc('bots.memory.history', { botId: bot.id });
      assert(history.rows.length > 0);
      return { sessionId, historyRows: history.rows.length };
    });
  }
  report.success = true;
} catch (error) {
  report.failure = String(error.stack ?? error);
  console.error(report.failure);
  process.exitCode = 1;
} finally {
  await host?.stop();
  report.finishedAt = new Date().toISOString();
  await mkdir(join(root, '.local'), { recursive: true });
  await writeFile(join(root, '.local/bot-acceptance-results.json'), JSON.stringify(report, null, 2) + '\n');
}
