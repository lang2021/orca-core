# ORCA Core — standalone Bot slice
Official English version · V0.2.0

A separate extraction of Orca's complete Bot vertical slice on its original `orcad` host. Donor: Orca 1.4.214, commit `2449fc8b384324884618e0e44ce8f85995a8d721`. The donor is unchanged. No ALMA/OpenBot implementations were added.

## 1. Run and verify

Prerequisites: macOS arm64 for this verified baseline, Node 24, Corepack, the original native build toolchain, and network access for pinned packages/runtimes. The original package pins pnpm 12.18.0 and Bun 1.5.0. Runtime and Node-pool tests use the original packaged Node 24.22.3. Other operating systems retain their source branches but have not been qualified.

```sh
npm run setup
npm run build
npm run check
npm run typecheck
npm run test:subsystem
npm run test:runtime
# Uses existing Agent accounts, creates fresh test-owned profiles and sessions:
npm run accept:live
# Long-running host; stop with Ctrl-C:
npm start
# In a second terminal:
npm run cli -- status --json
```

The runtime profile defaults to `.local/runtime`. `ORCA_SLICE_USER_DATA` selects another explicit profile. No test reads or edits personal Bot conversations. Agent logins and provider-native session files remain external runtime prerequisites, as in Orca. Live tests invoke paid/authenticated model services and are kept outside unattended CI.

`npm run setup` installs original frozen dependencies with lifecycle scripts disabled, then runs the original Bun/esbuild rebuilds. `npm run build` uses the original workspace, mobile postinstall/web build and orcad packaging entry points. It adds only a generated `package.json` CommonJS boundary to the distribution. `sh ci/check.sh` combines provenance, build, Node/CLI typechecks, subsystem tests and the original real terminal/runtime smoke. Run setup before the gate on a fresh checkout.

## 2. What is here

`engine/` retains 33,247 donor files: Bot identity/home/persona/memory/skills, native Agent adapters and journals, task/dispatch/worker orchestration, mail, groups, authority/permissions, persistence, lifecycle and their host/build dependencies. The source graph has 25,159 members, zero unresolved literal imports, 33 registered child entry points, and an explicit dynamic/resource inventory. This is a conservative vertical slice on the original host, not a minimized library.

No Bot implementation or Agent loop was rewritten. Orca's original model/tool ownership, unknown-outcome semantics, permission gates, worker result settlement and automatic wake behavior remain intact. The legacy independent concurrency leaves are still present and tested.

## 3. Evidence and limitations

Read the [delivery report](docs/STANDALONE_BASELINE.md), [feature map](docs/FEATURE_MAP.md), [architecture](docs/ARCHITECTURE.md) and [verification record](research/extraction/verification.json). [Imported-file provenance](research/extraction/imported-files.json), [source graph](research/extraction/source-closure.json), [runtime/resource inventory](research/extraction/runtime-closure.json), and [complete original lock graphs](research/extraction/dependency-lock-closure.json) make the boundary reviewable.

Verified: original build, Node/CLI typechecks, 487 test files (2,633 passing, 17 skipped), real terminal I/O, real Codex and Pi Bot turns, persona/memory/skill consumption, completion receipts, restart continuation, two-member Group routing/results, actual delegated worker settlement/report/wake, and relocated native execution. This does not certify every provider, SaaS connector, remote peer, OS or desktop-only integration. Their code is retained; prerequisites and unverified paths are documented.

## 4. Project and licensing

Canonical local repository: `~/My_Digital_Vault/Nexus/10_Active/orca-core`. Implementation worktree: `~/My_Digital_Vault/Nexus/30_Workbench/orca-core-bot-slice`. Use explicit paths if this chat still records `~/Documents/ChatGPT/bots` as cwd. No remote publishing is authorized.

Project-authored files remain private (`UNLICENSED`). Imported Orca code keeps its [MIT notice](licenses/ORCA-MIT.txt) and `engine/LICENSE`; vendored and third-party dependencies retain their own notices. See [third-party notices](THIRD_PARTY_NOTICES.md). Further reduction and optimization are outside this milestone.
