# Standalone Bot architecture
Official English version · V0.2.0

## 1. Implemented ownership

The original `engine/src/main/orcad/main.ts` boots the original runtime service. `engine/src/main/runtime/construction/` wires the Bot and orchestration slots; RPC registration reaches shared workspace, persistence, permissions and Agent infrastructure. Bot identity/home state belongs to the Bot subsystem. Native Agent/session/journal state belongs to the original session layer and its provider. Task, Dispatch, worker lifecycle, mailbox and delivery receipts stay distinct in the original orchestration database.

```mermaid
flowchart LR
 Client[Original CLI or paired app client] --> RPC[Original RPC authorization and registry]
 RPC --> Bots[Bot identity, Home, persona, memory, skills]
 Bots --> Sessions[Native sessions and journal]
 Sessions --> Native[Codex / Pi / other original adapters]
 RPC --> Orch[Task / Dispatch / Worker / Mail / Group]
 Orch --> Sessions
 Orch --> DB[(Original SQLite stores)]
 Bots --> DB
 Sessions --> DB
 Native --> Model[Provider-owned model and tool loop]
```

## 2. Actual execution paths

Owner pairing → `bots.create` → original home reservation/scaffolding and Bot registration → `bots.session.start` → original session binding → keyed `agent.send` admission → native Agent → tool → journal/turn end → `agent.wait` completion receipt. Creation uses the original paired-person transport; local CLI creation is refused as in Orca. The test harness uses `takingOver:true` to avoid an unsolicited first greeting.

Coordinator native tool → original packaged CLI → `worker-start` → original Run/Task/Dispatch and native worker session → worker read tool → `worker_done` → durable Task result/Dispatch completion/worker settlement/mail → coordinator wake and result. Live DB inspection confirms these are separate records, not an assistant saying it delegated.

Group creation → explicit `all` reply policy → two original member sessions → separate native turns → persisted replies/outcomes → read after restart. Default Group policy selects one member; it is not automatically a broadcast.

## 3. Retained closure

`engine/src/main/bots` (740 files), orchestration (868), native-chat/agent-session (1,772), original shared/host infrastructure (20,832), host tests (3,050), mobile build context (4,590), build/native/resources/root context (1,395). These are mutually exclusive inventory labels, not independently deployable modules or minimal dependency measurements. Host registration and original packaging account for broad retention. No dependency reduction is claimed.

Static imports, original lock graphs, child entries and resource staging are complementary evidence. Nonliteral plugin imports remain original extension points; speech backends/models remain optional runtime downloads. Seven calls to a local function named `require` are not module loaders. Test-generated dynamic modules are classified separately. See the machine manifests for every path/hash.

## 4. Adaptations and safety boundaries

All copied production implementations are unchanged. One original test-routing file adds catalog persistence to the original Node pool because Bun truncates NUL-separated SQLite text keys. Tests run with the packaged Node rather than the older system Node. A generated distribution `package.json` sets CommonJS to preserve original server/worker filenames under an ESM parent. New root scripts only drive original build/typecheck/test/runtime entry points and public transports.

Bot Home folders provide context separation, not an OS sandbox. Existing Agent credentials and native histories remain owned by the original provider tooling. Private `.local` test artifacts are ignored. No donor, personal Bot data, original app process, provider account configuration or native Agent Loop is replaced. External provider calls are not covered by a local database transaction.
