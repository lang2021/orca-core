# ORCA Core project protocol
Official English version · V0.1.0

1. Read [README](README.md), [feature map](docs/FEATURE_MAP.md) and [research index](docs/RESEARCH_INDEX.md) before relevant work. Reuse established research; inspect donor source only to resolve a concrete gap, contradiction, version change or extraction check. State that reason.
2. ORCA is a read-only donor at the pinned SHA in `research/provenance.json`. Changes belong to this repository and its registered worktrees. Follow the inherited local Git/worktree protocol; no remote publication is part of bootstrap.
3. Keep identity, native session binding, task, attempt, worker and delivery distinct. Preserve explicit unknown outcomes, authority checks and local transaction boundaries. Native runtimes continue to own model/tool loops.
4. Every copied source requires origin path, fixed SHA, hash, modification status and license notice in `research/provenance.json`. Prefer a verified copy or a narrow port over a broad facade. Do not import runtime/account/UI domains into the concurrency leaf.
5. Run `npm run check` for affected implementation or provenance changes. CI uses `ci/check.sh`, the same gate. Research-reference integrity uses `npm run check:research` locally; it is not a runtime acceptance test.
6. Maintain English documents with matching `.zh-CN.md` review drafts. Update feature status and verification evidence with behavior changes. Label source facts, engineering choices and unverified behavior separately.
7. Global rules cover worktrees, versioning and local integration. This project does not grant permission to alter live Bots, migrate sessions, call paid models or contact other Agents.
