# ORCA Core
Official English version · V0.1.0

An independent local project for extracting ORCA's reusable Bot/session/orchestration capabilities. The initial donor is ORCA 1.4.214 at `2449fc8b384324884618e0e44ce8f85995a8d721`.

The first delivery is a project foundation and two unchanged concurrency leaves, not a complete Bot platform. Codex/Pi adapters, durable task/attempt state, mail, context receipts and recovery are planned extraction boundaries. Their standalone feasibility is unproved.

## 1. Start here

- [Architecture and ownership](docs/ARCHITECTURE.md)
- [Capability map and actual status](docs/FEATURE_MAP.md)
- [Extraction sequence and decision gates](docs/EXTRACTION_PLAN.md)
- [Existing research index](docs/RESEARCH_INDEX.md)
- [Lessons](docs/LESSONS.md), [project protocol](AGENTS.md), [change record](CHANGELOG.md)
- [Copied-source provenance](research/provenance.json), [third-party notices](THIRD_PARTY_NOTICES.md)

## 2. Verify

Requires Node.js 24.15 or later and npm; no dependency installation or provider account is needed. Run `npm run check` or `sh ci/check.sh`. It checks source provenance, local document structure and semantic concurrency fixtures. `npm run check:research` additionally verifies local report hashes and requires the original research paths. Native TypeScript stripping does not type-check; broader type/build checks belong to a future selected runtime boundary.

## 3. Current code

`src/concurrency/index.ts` exports the copied keyed-operation/drain functions and PrioritySemaphore. Fixtures cover key ordering, cross-key progress, failure isolation, stable-tail drain, dynamic priority, idempotent release and abort removal. No database or native Agent execution exists yet. See the feature map before assuming a capability works.

## 4. Locations and licensing

Canonical project: `/Users/marsdrifter/My_Digital_Vault/Nexus/10_Active/orca-core`. Bootstrap worktree: `/Users/marsdrifter/My_Digital_Vault/Nexus/30_Workbench/orca-core-bootstrap`. Local Git only; donor unchanged. The initial chat recorded `/Users/marsdrifter/Documents/ChatGPT/bots`, so bootstrap commands use explicit worktree paths. An attached worktree does not imply that default cwd changed.

Project-authored material remains private (`UNLICENSED`); no project distribution license is selected. The two imported ORCA files retain the upstream MIT notice in `licenses/ORCA-MIT.txt`. ALMA/OpenBot code is not imported.
