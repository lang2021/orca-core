import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';

// Run with the original distribution's pinned Node. Read-only and test-owned profile only.
export function verifyOrchestrationDb(profile, nonce) {
  const db = new DatabaseSync(join(profile, 'orchestration.db'), { readOnly: true });
  try {
    const tasks = db.prepare('SELECT id,status,result FROM tasks').all().filter(t => t.result?.includes(nonce));
    assert.equal(tasks.length, 1, 'Exactly one Task must report this fresh result');
    const task = tasks[0];
    assert.equal(task.status, 'completed');
    const result = JSON.parse(task.result);
    assert.equal(result.provenance, 'worker_report');
    assert.equal(result.outcome, 'succeeded');
    const dispatches = db.prepare('SELECT id,status,assignee_orca_session_id FROM dispatch_contexts WHERE task_id=?').all(task.id);
    assert.equal(dispatches.length, 1);
    const dispatch = dispatches[0];
    assert.equal(dispatch.status, 'completed');
    const worker = db.prepare('SELECT state,stage FROM worker_dispatches WHERE dispatch_id=?').get(dispatch.id);
    assert.equal(worker.state, 'succeeded'); assert.equal(worker.stage, 'settled');
    const mail = db.prepare('SELECT type,payload,delivered_at FROM messages WHERE id=?').get(result.messageId);
    assert.equal(mail.type, 'worker_done'); assert(mail.delivered_at);
    const payload = JSON.parse(mail.payload);
    assert.equal(payload.dispatchId, dispatch.id); assert.equal(payload.taskId, task.id);
    const receipts = db.prepare('SELECT count(*) n FROM mutation_receipts').get().n;
    assert(receipts > 0);
    return { taskId: task.id, dispatchId: dispatch.id, workerSessionId: dispatch.assignee_orca_session_id,
      task: task.status, dispatch: dispatch.status, worker: worker.state, stage: worker.stage,
      reportDelivered: true, mutationReceipts: receipts, workerSettings: payload.workerSettings };
  } finally { db.close(); }
}
if (process.argv[2]) console.log(JSON.stringify(verifyOrchestrationDb(process.argv[2], process.argv[3])));
