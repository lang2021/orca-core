# Research evidence index
Official English version · V0.2.1

## 1. Included evidence

Start with the [standalone report](STANDALONE_BASELINE.md), [architecture](ARCHITECTURE.md), [feature map](FEATURE_MAP.md) and [verification manifest](../research/extraction/verification.json). These are included and sufficient to review this extraction without access to external research.

## 2. External research catalogue

Earlier investigations remain external. Names and original bilingual hashes are preserved in [sources.json](../research/sources.json); documents and local machine paths are not bundled. Read existing evidence before repeating source inspection when those materials are available.

- R01: ORCA architecture investigation — `orca-architecture/ORCA_Architecture_Research.en.md` / `orca-architecture/ORCA_Architecture_Research.md`
- R02: Bot collaboration appendix — `orca-architecture/appendices/bot-collaboration.en.md` / `orca-architecture/appendices/bot-collaboration.zh-CN.md`
- R03: Harness/context/memory appendix — `orca-architecture/appendices/harness-memory-performance.en.md` / `orca-architecture/appendices/harness-memory-performance.zh-CN.md`
- R04: Latest ORCA capability evidence — `Bot-Subsystem-Deep-Study/contributions/orca.en.md` / `Bot-Subsystem-Deep-Study/contributions/orca.zh-CN.md`
- R05: Extraction asset catalogue — `Bot-Subsystem-Deep-Study/03-Asset-Catalog.en.md` / `Bot-Subsystem-Deep-Study/03-Asset-Catalog.zh-CN.md`

## 3. Optional hash verification

If you have these original reports, arrange the two folders beneath a directory you control, then run:

```sh
ORCA_RESEARCH_ROOT=/path/to/research npm run check:research
```

This optional command requires the actual external files and fails when they are missing or changed. It is not part of build/run/public CI. F means source fact; I means engineering inference; U means unverified. Baseline runtime acceptance is documented in the included standalone report.
