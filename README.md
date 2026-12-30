# ORCA Core

**The Orca Bot subsystem, extracted as a standalone runtime for building Bot platforms.**

[English — official](README.md) · [简体中文 — 审核稿](README.zh-CN.md) · [Architecture](docs/ARCHITECTURE.md) · [Verification report](docs/STANDALONE_BASELINE.md)

[![MIT license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Source checks](https://github.com/lang2021/orca-core/actions/workflows/ci.yml/badge.svg)](https://github.com/lang2021/orca-core/actions/workflows/ci.yml)

ORCA Core keeps Orca's Bot identities, native Agent adapters, sessions, memory, skills, messaging and orchestration together in an independently buildable vertical slice. It runs on the original `orcad` host without launching the original Orca desktop application.

This is a foundation for developers who want to understand, reuse or extend a working Bot architecture. The first release prioritizes preserving behavior and establishing a verifiable baseline. It retains the original infrastructure and build context; dependency reduction comes later.

## 1. What you get

- **Persistent Bots:** identity, configuration, isolated Home folders, persona, conversations and lifecycle management.
- **Native Agent execution:** existing Codex, Pi and other upstream adapters retain ownership of their model/tool loops and native history.
- **Memory and skills:** original memory history/reconciliation, skill discovery, synchronization and recovery mechanisms.
- **Durable work orchestration:** distinct Run, Task, Dispatch and Worker records, permission and authority checks, result receipts and restart state.
- **Messaging and collaboration:** worker delegation, `worker_done` reporting, coordinator wake-up, Group rooms and member sessions.
- **A traceable extraction:** pinned upstream source, per-file hashes, dependency graphs, process/resource inventories and reproducible acceptance scripts.

Codex and Pi are the adapters exercised in live acceptance. Other provider, connector and remote collaboration implementations are retained, with their qualification limits stated below.

## 2. Quick start

### Prerequisites

The verified platform is **macOS on Apple Silicon**. Other platform branches remain in the source, but have not been qualified by this project.

| Requirement | Details |
|---|---|
| Node.js | 24.15 or newer in the 24.x line; the built runtime and Node test pool use upstream's pinned Node 24.22.3 |
| Corepack | Available on `PATH`; the upstream package selects pnpm 12.18.0 |
| Native build tools | Xcode Command Line Tools and the upstream native build prerequisites, including Python/CMake where required |
| Network | Needed for original frozen package dependencies and pinned runtime downloads |
| Agent CLI and login | Required for live Agent execution; Codex 0.180.0 and Pi 1.12.0 were used for baseline acceptance |

Bun 1.5.0 is installed through the original dependency setup. Agent executables and credentials are external prerequisites and are not included in this repository. Installed dependencies and generated assets require substantially more disk space than the source checkout.

```sh
git clone https://github.com/lang2021/orca-core.git
cd orca-core

npm run setup
npm run build
npm start
```

`setup` installs the two original frozen dependency graphs and prepares Bun/esbuild. `build` runs the original workspace build, mobile asset generation and orcad packaging. The mobile build context is retained because the original packager requires its verified web manifest and assets.

The server uses a project-local `.local/runtime` profile by default. Its startup output provides connection and pairing information. Stop it with **Ctrl-C**. In a second terminal:

```sh
npm run cli -- status --json
```

Use `ORCA_SLICE_USER_DATA` to select an explicit alternative profile. The same value must be supplied to the server and its CLI.

Bot creation follows Orca's original **owner/pairing interface**; an Agent's local CLI is deliberately refused that operation. This repository supplies the runtime, original APIs and executable acceptance clients, rather than a new desktop UI. [The live Bot script](scripts/acceptance-bots.mjs) demonstrates owner pairing, creation, memory, skills and native conversations.

## 3. Architecture

```mermaid
flowchart LR
    Client[CLI / paired owner client] --> RPC[Original RPC and authorization]
    RPC --> Bot[Persistent Bot identity and Home]
    Bot --> Context[Persona / memory / skills]
    Context --> Session[Native session and journal]
    Session --> Agent[Codex / Pi / upstream adapters]
    RPC --> Work[Run / Task / Dispatch / Worker]
    Work --> Session
    Work --> Mail[Durable mail / results / wake]
    Mail --> Session
    Bot --> DB[(Original persistence)]
    Work --> DB
    Session --> DB
```

A Bot is a persistent identity; a Worker is an execution resource. A native turn ending is distinct from a Task being durably accepted as completed. Native runtimes own the Agent loop; Orca owns Bot identity, orchestration, routing, authority and persistence. These ownership boundaries remain intact.

The extraction retains **33,247 upstream files**, a **25,159-member source graph**, **33 child-process entry points** and the original lockfiles. Those figures describe the retained boundary, not a claim of minimum code size. See [architecture](docs/ARCHITECTURE.md) and the [22-capability map](docs/FEATURE_MAP.md).

## 4. Verification

The V0.2.0 runtime baseline was exercised through actual execution, in addition to compilation and source analysis. V0.2.1 prepares that baseline for public use without changing the Bot implementation.

| Check | Baseline result |
|---|---|
| Original build and production-seam checks | Passed |
| Original Node and CLI typechecks | Passed |
| Subsystem regression suite | 487 files; **2,633 passed**, 0 failed, 17 original skips |
| Opt-in native SQLite lock test | 1 passed separately |
| Independent host, pairing, real PTY and CLI I/O | Passed |
| Real Codex and Pi Bot turns | Persona, memory, skill and tool assertions passed |
| Restart continuation | Actual continuation responses and persisted identity/history checked |
| Two-Bot Group | Both native member results persisted across restart |
| Real delegated worker | Task/Dispatch/Worker settlement, delivered report and coordinator wake checked |
| Relocated runtime | Copied distribution ran a real native Bot turn and survived restart |

Reproduce the checks:

```sh
# No Agent login required:
npm run check
npm run build
npm run typecheck
npm run test:subsystem
npm run test:native-lock
npm run test:runtime

# Runs the local build/typecheck/test/runtime gate after setup:
sh ci/check.sh

# Uses your existing Agent logins and may incur provider usage:
npm run accept:live
```

Live acceptance creates fresh test-owned profiles and sessions; it does not target existing personal Bots. Logs and profiles remain in ignored `.local/`. GitHub Actions runs the dependency-free source/provenance/documentation gate; the native and authenticated acceptance gates remain explicit local commands.

The [full report](docs/STANDALONE_BASELINE.md) and [machine-readable verification](research/extraction/verification.json) describe the evidence and original skipped tests. They are baseline records, not a promise that every environment or provider has been exercised.

## 5. Scope and current limits

**Qualified:** the macOS arm64 standalone baseline and the paths listed in the verification table.

**Retained but not fully live-qualified:** other Agent providers and account switching; remote/federated/team peers; real SaaS connector authorization; scheduled proactive behavior; background memory tidy/learning calls; speech downloads; desktop-specific integrations; Linux and Windows execution.

Home folders separate context; they are not OS sandboxes. A successful worker report does not prove an uninterrupted final native response. No throughput, token, cache-hit or memory-efficiency benchmark is claimed. The V0.2.1 publication does not redesign the runtime or reduce its dependencies.

## 6. Repository guide

```text
engine/                 Original Bot, Agent, orchestration and host/build dependencies
src/concurrency/        Two unchanged standalone concurrency utilities
scripts/                Setup, build, provenance and runtime acceptance entry points
ci/check.sh             Shared local engineering gate
.github/workflows/      Public source/provenance checks
docs/                   Paired English and Chinese architecture/acceptance documents
research/extraction/    Source, dependency, process/resource and verification manifests
licenses/               Preserved upstream license notice
```

Start with:

- [Architecture and ownership](docs/ARCHITECTURE.md)
- [Capability map](docs/FEATURE_MAP.md)
- [Extraction and acceptance report](docs/STANDALONE_BASELINE.md)
- [Imported source provenance](research/extraction/imported-files.json)
- [Runtime/resource closure](research/extraction/runtime-closure.json)
- [Engineering protocol](AGENTS.md)
- [Changelog](CHANGELOG.md)

Historical external research is catalogued by name and hash in [the research index](docs/RESEARCH_INDEX.md). Those external documents are not needed to clone, build or run this project.

## 7. Upstream and license

This independent extraction is based on [stablyai/orca](https://github.com/stablyai/orca) **1.4.214**, pinned to [2449fc8b384324884618e0e44ce8f85995a8d721](https://github.com/stablyai/orca/tree/2449fc8b384324884618e0e44ce8f85995a8d721). The original donor was not modified, and its production implementations are retained unchanged. One upstream test-pool routing file is adapted; the distribution gains an explicit generated CommonJS boundary.

Project-authored code and documentation are released under the [MIT License](LICENSE). Orca's original **Copyright 2026 Lovecast Inc.** and MIT notice are preserved in [licenses/ORCA-MIT.txt](licenses/ORCA-MIT.txt) and [engine/LICENSE](engine/LICENSE). Vendored packages and other dependencies retain their own licenses; see [third-party notices](THIRD_PARTY_NOTICES.md).

Contributions should preserve the native Agent and orchestration contracts, update affected provenance and verification, and keep the English documentation and Chinese review drafts aligned. Run the checks appropriate to the change before submitting a pull request.
