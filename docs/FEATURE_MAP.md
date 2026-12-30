# Capability map
Official English version · V0.1.0
Each status describes this repository, not what ORCA can do. Source: `research/capabilities.json`.
| ID | Capability | Status | Entry | Verification |
|---|---|---|---|---|
| C01 | Keyed operation serialization | verified-leaf | `src/concurrency/keyed-serialized-operations.ts` | Same-key order, cross-key progress, failure isolation and stable-tail drain |
| C02 | Priority semaphore | verified-leaf | `src/concurrency/priority-semaphore.ts` | Dynamic priority, idempotent release and abort removal |
| C03 | Native runtime binding | planned | `none` | Acquire/resume, submit, observe, cancel, loss/unknown and protocol fixtures |
| C04 | Task and attempt authority | planned | `none` | Transactional claim, duplicate result, stale report and restart fixtures |
| C05 | Durable mail and receipts | planned | `none` | Durable intent, correlated receipt, lost ACK and post-commit redrive |
| C06 | Versioned context delivery | planned | `none` | Revision/held/recorded distinction, compaction and resume reconciliation |
| C07 | Bot identity and scope | planned | `none` | Identity/home/session separation, permission and creation compensation |
| C08 | Memory, skills and team services | deferred | `none` | Adopt only after core flow; preserve writer ownership, budgets and review |

The verified leaves are process-memory helpers; they do not prove distributed admission, crash durability or native runtime acceptance. Run the relevant fixtures through `npm run check`.
