import { spawn } from 'node:child_process';
import { readFile, mkdir, mkdtemp, open } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import { build } from '../engine/node_modules/esbuild/lib/main.js';

export const root = resolve(import.meta.dirname, '..');
export const engine = join(root, 'engine');
export async function startHost(profile, distribution = join(engine, 'out/orcad')) {
  await mkdir(join(root, '.local'), { recursive: true });
  profile ??= await mkdtemp(join(root, '.local', 'acceptance-'));
  const runtimeHash = (await readFile(join(distribution, '.runtime-node'), 'utf8')).trim();
  const node = resolve(distribution, `../runtimes/node-${runtimeHash}/bin/node`);
  const client = join(root, '.local/rpc-client.cjs');
  await build({ entryPoints: [join(root, 'scripts/runtime-client.ts')], outfile: client,
    bundle: true, platform: 'node', format: 'cjs',
    nodePaths: [join(engine, 'node_modules')], logLevel: 'silent' });
  const { sendRequest, RemoteRuntimeSharedControlConnection, parsePairingCode, pairedRuntimeConnectionFromOffer } = await import(pathToFileURL(client).href);
  const log = await open(join(profile, 'host.log'), 'a');
  const child = spawn(node, [join(distribution, 'orcad.js'), '--port', '0', '--json', '--no-pairing'], {
    cwd: distribution, env: { ...process.env, ORCA_USER_DATA: profile, ORCA_BACKGROUND_LAUNCH: '1' },
    stdio: ['ignore', log.fd, log.fd]
  });
  let exited = false;
  child.once('exit', () => { exited = true; });
  async function stop() {
    if (!exited) child.kill('SIGTERM');
    for (let i = 0; i < 100 && !exited; i++) await delay(100);
    if (!exited) { child.kill('SIGKILL'); await new Promise(r => child.once('exit', r)); }
    await log.close();
  }
  try {
    let metadata;
    for (let i = 0; i < 300; i++) {
      if (exited) throw new Error(`Standalone host exited before ready; private log: ${profile}/host.log`);
      try {
        metadata = JSON.parse(await readFile(join(profile, 'orca-runtime.json'), 'utf8'));
        if (metadata.pid === child.pid) break;
      } catch {}
      metadata = undefined;
      await delay(100);
    }
    if (!metadata) throw new Error('Standalone host readiness timed out');
    const rpc = async (method, params = {}, timeout = 30000) => {
      const result = await sendRequest(metadata, method, params, timeout,
        method === 'agent.send' ? { orchestrationRequestId: randomUUID() } : undefined);
      if (!result.ok) throw new Error(`${method}: ${result.error.code}: ${result.error.message}`);
      return result.result;
    };
    let owner;
    const close = stop;
    const ownerRpc = async (method, params = {}, timeout = 30000) => {
      if (!owner) {
        const offer = await rpc('pairing.createOffer', { scope: 'runtime', address: '127.0.0.1', grantDesktopControl: true });
        if (!offer.available) throw new Error(`Pairing unavailable: ${offer.reason ?? offer.message}`);
        const parsed = parsePairingCode(offer.pairingUrl);
        if (!parsed) throw new Error('Pairing offer could not be parsed');
        owner = new RemoteRuntimeSharedControlConnection(pairedRuntimeConnectionFromOffer(parsed));
      }
      const result = await owner.request(method, params, timeout);
      if (!result.ok) throw new Error(`${method}: ${result.error.code}: ${result.error.message}`);
      return result.result;
    };
    return { profile, rpc, ownerRpc, stop: async () => { owner?.close(); await close(); } };
  } catch (error) { await stop(); throw error; }
}
