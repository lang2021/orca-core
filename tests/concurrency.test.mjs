import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PrioritySemaphore,
  runKeyedSerializedOperation,
  drainSerializedPromiseQueue,
} from '../src/concurrency/index.ts';

test('dynamic priority and idempotent permit release', {timeout: 3000}, async () => {
  const sem = new PrioritySemaphore(1);
  const first = await sem.acquire(0);
  let priority = 10;
  const order = [];
  const fixed = sem.acquire(5).then(release => {
    order.push('fixed');
    release();
  });
  const promoted = sem.acquire(() => priority).then(release => {
    order.push('promoted');
    release();
    release();
  });
  priority = 0;
  assert.equal(sem.pendingCount, 2);
  first();
  first();
  await Promise.all([fixed, promoted]);
  assert.deepEqual(order, ['promoted', 'fixed']);
  assert.equal(sem.pendingCount, 0);
});

test('abort removes a waiting acquisition', {timeout: 3000}, async () => {
  const sem = new PrioritySemaphore(1);
  const held = await sem.acquire(0);
  const controller = new AbortController();
  const rejected = assert.rejects(sem.acquire(0, controller.signal), /cancelled/);
  controller.abort(new Error('cancelled'));
  await rejected;
  assert.equal(sem.pendingCount, 0);
  held();
});

test('key ordering, independent progress, failure isolation and stable-tail drain', {timeout: 3000}, async () => {
  const queues = new Map();
  const events = [];
  let unblock;
  const gate = new Promise(resolve => { unblock = resolve; });
  const first = runKeyedSerializedOperation(queues, 'a', async () => {
    events.push('a1');
    await gate;
    throw new Error('expected failure');
  });
  const failed = assert.rejects(first, /expected failure/);
  const second = runKeyedSerializedOperation(queues, 'a', async () => {
    events.push('a2');
    return 2;
  });
  await runKeyedSerializedOperation(queues, 'b', async () => { events.push('b1'); });
  assert.deepEqual(events, ['a1', 'b1']);
  unblock();
  await failed;
  assert.equal(await second, 2);
  const idle = Promise.resolve();
  await drainSerializedPromiseQueue(() => queues.get('a') ?? idle);
  assert.deepEqual(events, ['a1', 'b1', 'a2']);
  assert.equal(queues.size, 0);
});
