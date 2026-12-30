# Bot capability map
Official English version · V0.2.0

## 1. Evidence levels

Live evidence and source retention are different claims. `regression` means original automated tests; `retained-not-live-qualified` means code retained without external integration acceptance. This map is generated from [capabilities.json](../research/capabilities.json); see the [baseline report](STANDALONE_BASELINE.md).

## 2. Features

| ID | Capability | Status | Entry | Verification |
|---|---|---|---|---|
| C01 | Keyed serialization | verified-leaf | [src/concurrency/keyed-serialized-operations.ts](../src/concurrency/keyed-serialized-operations.ts) | Concurrency fixtures |
| C02 | Priority admission | verified-leaf | [src/concurrency/priority-semaphore.ts](../src/concurrency/priority-semaphore.ts) | Concurrency fixtures |
| C03 | Bot identity, configuration and Home | live-and-regression | [engine/src/main/bots](../engine/src/main/bots) | Live creation, original scaffold, list after restart |
| C04 | Persona and dynamic instructions | live-and-regression | [engine/src/main/bots/soul-memory](../engine/src/main/bots/soul-memory) | Persona tag plus memory/skill/tool round trip; original regressions |
| C05 | Workspace/context separation | live-and-regression | [engine/src/main/bots/workspaces](../engine/src/main/bots/workspaces) | Independent Bot homes and memory tags; folder is not an OS sandbox |
| C06 | Native session binding and continuation | live-and-regression | [engine/src/main/runtime/agent-session](../engine/src/main/runtime/agent-session) | Codex and Pi fresh sessions, restart, prior nonce continuation |
| C07 | Agent models, tools and adapters | live-and-regression | [engine/src/main/native-chat](../engine/src/main/native-chat) | Real Codex/Pi file tools; other adapters retained, not live-qualified |
| C08 | Tool permissions and caller authority | live-and-regression | [engine/src/main/runtime/rpc/methods/bots/access](../engine/src/main/runtime/rpc/methods/bots/access) | CLI Bot creation refused; original paired owner succeeds; original tests |
| C09 | Context generations, compaction and caches | regression | [engine/src/main/native-chat](../engine/src/main/native-chat) | Original native-chat regressions; no token/performance claim |
| C10 | Long-term memory and history | live-and-regression | [engine/src/main/bots/soul-memory](../engine/src/main/bots/soul-memory) | RPC memory edit/history, actual model read, persistence and history regressions |
| C11 | Skills discovery and synchronization | live-and-regression | [engine/src/main/bots/skills](../engine/src/main/bots/skills) | Own skill scan/consumption and original copy-recovery regressions |
| C12 | Task/Dispatch/Worker delegation | live-and-regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | Actual Codex worker; separate completed task/dispatch, succeeded/settled worker |
| C13 | Mail routing, result reporting and wake | live-and-regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | Delivered worker_done, durable receipts and coordinator auto-wake |
| C14 | Concurrency, queues and races | regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | Original task/dispatch race/invariant and session tests; no load benchmark |
| C15 | Group rooms and multi-Bot replies | live-and-regression | [engine/src/main/bots/groups](../engine/src/main/bots/groups) | Explicit all-mode two-member native turns and results after restart |
| C16 | Turn completion and automatic continuation | live-and-regression | [engine/src/main/runtime/agent-session](../engine/src/main/runtime/agent-session) | agent.wait done/success and real worker mail wake; original regressions |
| C17 | Persistence and restart recovery | live-and-regression | [engine/src/main/persistence](../engine/src/main/persistence) | Original terminal/runtime smoke; real Bot/session/group/task state after restart |
| C18 | Unknown, cancellation and failure state | regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | Original fault/race tests; live interrupted native tail preserves settled Task |
| C19 | Logs and diagnostics | live-and-regression | [engine/src/main/native-chat/agent-session-journal](../engine/src/main/native-chat/agent-session-journal) | Original journal/RPC receipts and private host logs; sanitized report |
| C20 | Schedules, autonomous behaviors and learning | retained-not-live-qualified | [engine/src/main/bots](../engine/src/main/bots) | Original implementations retained; background learning/tidy/provider costs not measured |
| C21 | Remote/federated/team/connector integration | retained-not-live-qualified | [engine/src/main/runtime](../engine/src/main/runtime) | Original infrastructure retained; external peers/services/accounts required |
| C22 | Standalone build, host and native distribution | live-and-regression | [engine/src/main/orcad](../engine/src/main/orcad) | Original build/typechecks, real PTY, relocated real Bot and restart |
