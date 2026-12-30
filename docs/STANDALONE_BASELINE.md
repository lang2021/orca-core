# Orca Bot standalone baseline — extraction and acceptance
Official English version · V0.2.0 · 2026-12-30

## 1. Result and evidence vocabulary

**A standalone Bot baseline runs without the original Orca application.** The separate project retains Orca's original Bot architecture and original orcad host, rather than a replacement Agent loop or a reduced mock. Live tests used fresh isolated Bot identities, profiles and native sessions with the authorized existing Agent logins. The donor remained clean at the fixed commit.

**F** means directly supported by copied source, build output or actual execution. **I** means an engineering interpretation of that evidence. **U** means unverified. A complete retained implementation is not a claim that every external integration has been exercised.

F: original build and production-seam checks pass; original Node and CLI typechecks pass; 487 subsystem test files complete with 2,633 passed, zero failed and 17 skipped. Additional live checks cover original terminal I/O, Codex and Pi native turns, context/memory/skill use, restart continuation, two-member Group results, actual worker delegation/report/wake, and a relocated native runtime. The separately enabled native SQLite lock test is recorded in the verification manifest.

I: the appropriate fidelity-first boundary for this iteration is the original orcad runtime plus its required build/resource context. Reducing its central registry or replacing stores/adapters would introduce a different acceptance problem. No such reduction was attempted.

## 2. Baselines and preservation

| Item | Recorded baseline |
|---|---|
| Donor | the original local Orca checkout, Orca 1.4.214 |
| Commit | `2449fc8b384324884618e0e44ce8f85995a8d721` |
| Donor worktree | clean before and after extraction |
| New project | the independent `orca-core` repository and an isolated extraction worktree |
| Project milestone | V0.2.0; V0.1.0's two concurrency leaves remain |
| License evidence | original MIT copyright 2026 Lovecast Inc.; original vendored/dependency notices retained |
| Stack | original TypeScript/Node/Bun/pnpm/native modules, original SQLite and provider adapters |
| Toolchain | pnpm 12.18.0, Bun 1.5.0; original packaged Node 24.22.3 |
| Native CLIs exercised | Codex 0.180.0 and Pi 1.12.0 |
| Original runtime artifact | `0.1.0+756228e9118e`; this is Orca's own content-addressed orcad version, not the new project's version |

No donor file, native Agent loop, Bot production implementation, schema, permission policy, completion policy or task/message algorithm was changed. This is local Git delivery; no remote repository, push or publication was performed.

## 3. Extracted implementations and closure

The [per-file inventory](../research/extraction/imported-files.json) records **33,247 files / 240,116,707 bytes**, donor path/hash, current hash, category and modification state. One copied test-infrastructure file is adapted; all other imported files are unchanged. Original license and commit apply to the inventory, with third-party-specific notices preserved.

| Retention category | Files | Main implementation / dependency boundary |
|---|---:|---|
| Bot domain | 740 | `engine/src/main/bots/`: identity/controller store, home allocation, creation/import/templates, persona, memory, own/project skills, chats, work/items, groups, automation hooks, connectors and access |
| Orchestration domain | 868 | `engine/src/main/runtime/orchestration/`: Run/Task/Dispatch, worker lifecycle, authority, mail, receipts, recovery, DAG state and federation |
| Native chat / runtime Agent session | 1,772 | `engine/src/main/native-chat/`, `engine/src/main/runtime/agent-session/`: binding, context, journals, provider lifecycle, tools, queue admission and publication |
| Shared and original host infrastructure | 20,832 | shared contracts, runtime construction/RPC, provider/account discovery, workspace/catalog/filesystem, stores, daemon/process/thread/native services and imported preload/renderer contracts |
| Original host test context | 3,050 | retained tests/support needed by the original host typecheck and regression graph; not all were executed |
| Original mobile build context | 4,590 | original `mobile/`; original orcad packager requires a verified mobile-web manifest and its assets |
| Build/native/resource/root context | 1,395 | original config, lockfiles, workspace definitions, native sources, resources/plugins/skills and required metadata |

These are mutually exclusive inventory labels. They do not imply that the 20,832 host files are all Bot-specific, or that this is a minimum dependency closure. Broad registration/build context is intentionally retained; later trimming is a separate task.

The [AST graph](../research/extraction/source-closure.json) traverses Bot/orchestration/native-session seeds, actual retained main/CLI typecheck context, literal dynamic imports, exports and type imports, resolving workspace source conditions and aliases. It contains **25,159 members, 118 external specifiers and zero unresolved literal imports**. No traversal depth cap was used. Existing investigation reports were reused first; source visits resolved concrete extraction, packaging, API or failure gaps.

The [dependency inventory](../research/extraction/dependency-lock-closure.json) preserves every YAML document in both original frozen lockfiles, including importer/package/transitive snapshot and policy data. The result retains the original graph instead of hand-picking apparently direct libraries.

The [runtime closure](../research/extraction/runtime-closure.json) adds **33 original child entry points**, staged file hashes, pinned Node identity, two static URL resources and all 15 nonliteral sites:

- Seven `require(...)` occurrences are calls to a local history-plan function, not module loaders.
- Three sites load test-generated/local modules, retained with their tests.
- Plugin authoring loads the staged `resources/plugins/declarative/orca-test-hooks.mjs`; the original plugin runtime/testing/register resources remain present.
- The original launcher loads its staged boot file.
- The plugin worker loads a user-installed plugin entry under the original extension contract.
- Two optional speech sites load a user-installed/downloaded backend under the original speech-module contract.

User-installed Agent CLIs, plugins, speech models/backends and authenticated remote services are original runtime prerequisites, not missing source files to reconstruct. Native node-pty, filesystem watcher, journal lock, provider/process helpers, browser/ripgrep resources and process entries remain under original packaging checks.

## 4. Reusable module boundaries that were actually retained

| Capability | Source entry / implementation | Direct dependencies kept |
|---|---|---|
| Identity and configuration | `engine/src/main/bots/core/bot-controller-store.ts`, `create/bot-new-record.ts`; RPC `bots.create/update/list` | Bot DB worker, original registry/catalog/events, home allocator and shared Bot schemas |
| Home and context isolation | `engine/src/main/bots/workspaces/bot-home.ts`, `core/bot-home-allocation.ts` | profile-state roots, durable/conditional file writes, folder workspace/catalog and original caller scopes |
| Persona and memory | `engine/src/main/bots/soul-memory/`; RPC `bots.memory.edit/history/undo/forget` | SOUL.md/MEMORY.md, Bot history DB, turn-end reconciliation, original background tidy machinery |
| Skills | `engine/src/main/bots/skills/bot-own-skills.ts`, `bot-skill-projects.ts`, copy/recovery modules | original skill scanner, path-realness checks, symlink/copy policy, package adapters and filesystem observation |
| Native session/model/tools | `engine/src/main/native-chat/`, `engine/src/main/runtime/agent-session/` | original Codex/Pi/other adapter modules, model catalog/accounts, native command execution and journal workers |
| Context and token ownership | original session context/options/turn records and Bot prompt construction | native provider history, original compaction/generation/cache policies; no second replacement context engine |
| Delegation and messages | `engine/src/main/runtime/orchestration/`, RPC `methods/orchestration/` | original DB transactions, authority/fences, task/dispatch stores, worker launch/release, mail wake and durable receipts |
| Group collaboration | `engine/src/main/bots/groups/`, RPC `methods/bots/groups/bot-groups.ts` | original member session binding, room/thread stores, turn journal/indexer, routing/continuation and worker/mail integration |
| Lifecycle/recovery/results | original session lifecycle, worker turn-stop/release modules, profile writer and journals | pinned runtime, process/thread helpers, SQLite and original notification/publication order |
| Schedules/learning/connectors | original Bot automations, look-around, tidy and connector modules plus shared host dependencies | original scheduler/account/network/tool infrastructure; external prerequisites remain |

For each entry, the source graph and full inventory provide its actual file/dependency closure. The smallest *verified deployable* boundary this milestone ships is the original server distribution plus its sibling pinned Node, not any one row above. No row has been advertised as an independent npm library.

## 5. Runtime behavior verified

```mermaid
sequenceDiagram
 participant Owner as Paired owner test client
 participant Host as Extracted orcad
 participant Bot as Original Bot/session layer
 participant Agent as Real Codex or Pi
 Owner->>Host: bots.create / bots.session.start
 Host->>Bot: reserve home, persist identity, bind session
 Owner->>Host: keyed agent.send
 Host->>Agent: original context and native submit
 Agent->>Agent: read requested fixture using a tool
 Agent-->>Host: journal events and turn end
 Host-->>Owner: agent.wait done/success; agent.read
 Note over Host,Bot: host restart
 Owner->>Host: list/read + continuation
 Host->>Agent: resume original native session
 Agent-->>Owner: prior-turn value
```

Each Bot receives a different random persona tag, memory tag, skill tag and file value. The prompt does not supply those values. Tests assert the actual assistant result includes all four and a completed native tool event exists. This verifies consumption, not merely file creation. Memory history is queried through the original RPC, skill discovery through `bots.skillProjects.scan`, and both identities/histories survive restart. Cross-Bot memory files contain only their own tags. Folder separation is not an OS sandbox.

Original local CLI callers cannot create Bots: that attempt is refused. The test uses the original pairing offer and shared-control client as a person to create Bots, preserving the owner boundary. `takingOver:true` suppresses an unrelated first greeting using an existing original parameter. Mutating `agent.send` includes the original orchestration request identity; its accepted receipt is then passed to `agent.wait`. No permission check was bypassed or weakened.

The Group test explicitly sets `replyMode: all`, admits two distinct member sessions, requires both native replies with the fresh tag and successful outcomes, and reloads both results after host restart. The default one-member policy was observed and preserved.

The delegation test asks the coordinator to use only the **extracted packaged CLI**. One real Codex worker reads a fresh file value; the parent never receives that value in its task prompt. Original `worker_done` mail wakes the coordinator. Read-only DB verification confirms:

- One matching Task is `completed` with `worker_report` / `succeeded` result provenance.
- Its Dispatch is `completed` and binds a different worker session.
- Its worker record is `succeeded`, stage `settled`.
- The matching `worker_done` message is delivered, with the same Task/Dispatch IDs.
- Durable mutation receipts exist; the observed isolated run had seven.
- Original worker settings report admitted model `gpt-6.1-sol`, effort `medium`.
- The worker journal contains its completed read tool, independently of the coordinator's text.

The original real terminal smoke creates its own workspace/PTY, checks actual nonce command output and CLI round trip, then cleans up. The relocation test copies the original runtime distribution and sibling pinned Node to another directory, runs there with no source-directory cwd, creates a fresh Bot, performs a real native tool/model round trip and verifies restart persistence. No original Orca desktop process is launched.

## 6. Adaptations and failures resolved

| Finding | Confirmed cause | Resolution / boundary |
|---|---|---|
| First OAuth tests could not find client metadata | metadata JSON is read as a file, not a literal import | retain original `engine/docs/site/public/docs/oauth/client-metadata.json` |
| Original orcad packaging refused to proceed | verified mobile-web manifest/assets absent | retain original mobile build context, original install/postinstall/web build; keep the packaging guard |
| System-Node migration failures | Node 24.15's SQLite behavior differs from original pinned runtime | run tests with the packaged Node 24.22.3; migration cases pass |
| Catalog persistence loses NUL-separated keys in its test pool | Bun's SQLite text handling truncates those keys; pinned Node preserves them | one copied test-routing change adds that file to the original Node pool; catalog implementation unchanged |
| Relocated `.js` server interpreted as ESM | the new parent package has `type: module`; original server files are CommonJS | generated distribution `package.json` with `type: commonjs`; keep original filenames/launcher |
| Opt-in legacy lock test initially lacked development helper | normal server packaging stages the helper into the distribution, not the source test location | invoke original `build-journal-file-lock.mjs` before the opt-in test |

Build commands, explicit two-worker test selection, public transport/acceptance helpers, inventories, source checks and documentation are new project glue. Production Bot/runtime source is unchanged. The original API initially rejected unkeyed sends and agent-origin creation; the harness was corrected to use the original contracts rather than changing the server.

An observed worker response tail was interrupted around restart after its `worker_done` had settled. Its native journal reports the interruption/reconnect refusal, while the Task/Dispatch/worker/mail remain successfully settled. This is retained evidence of **task completion being separate from a final native assistant response**. It is not proof of seamless arbitrary in-flight provider recovery, and the harness does not resend uncertain work.

## 7. Reproducible verification and gates

See [README commands](../README.md), [the shared gate](../ci/check.sh) and [verification.json](../research/extraction/verification.json). The root source check validates every imported current hash, unchanged donor hash equality, closure membership, zero unresolved literal imports, child-entry count, classified dynamic sites, bilingual document structure/links and the unchanged concurrency leaves. It does not substitute for compilation or runtime execution.

`npm run test:subsystem` selects explicit existing tests in bots, orchestration, native-chat, runtime agent-session, Bot RPC and Agent-conversation RPC, excludes performance tests and caps workers at two. It refuses a missing/shrunk selection or executed-file mismatch. The passing run selected/executed all 487 files. Seventeen original skips are listed in the verification record; they are not counted as passes. They include Linux/WSL/case-sensitive-FS cases, a feature-disabled shared-host behavior, and the opt-in real native lock case, which is checked separately with its original flag/helper.

Private full logs, temporary profiles, native transcripts and pairing material stay in ignored `.local`. Committed evidence is sanitized and binds tests to copied source/lock hashes, original runtime artifact identity, platform and actual commands. Models remain nondeterministic; fresh random file values and durable state/tool assertions make success meaningful without claiming deterministic provider behavior or token/cache performance.

## 8. Missing capabilities, unverified paths and stop condition

F: no Bot production capability was intentionally deleted or replaced. The original desktop application shell, unrelated complete website/cloud deployments and unrelated product entry points are not delivered as separate runnable products. Required imported contracts/build context remain, and the original mobile-web runtime bundle is retained. Bot operations used here work through the original server/CLI/paired-client interfaces.

U: other Agent providers and account switching; actual remote/federated/team peers; SaaS connectors/OAuth approval on real services; scheduled proactive activity; background memory tidy/learning model calls; speech backend/model downloads; desktop-only window/computer integrations; Linux/Windows execution; crash-at-every-instruction-point and arbitrary provider/network failure. Their original implementations and applicable prerequisites are retained, but this baseline does not report them live-qualified. No token, cache-hit, throughput or memory-efficiency benchmark was performed.

There is no known unresolved blocker to the demonstrated **macOS arm64 standalone Bot baseline**. The above external/platform cases remain qualification work, not silently removed capabilities. A smaller library boundary, runtime substitution, dependency pruning, new UI or optimized orchestration would be a later milestone. Work stops here after source review and local integration.
