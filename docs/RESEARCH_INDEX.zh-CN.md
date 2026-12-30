# 研究证据索引
中文审核版 · V0.2.1

## 1. 仓库内证据

先读[独立报告](STANDALONE_BASELINE.md)、[架构](ARCHITECTURE.md)、[能力地图](FEATURE_MAP.md)和[验证清单](../research/extraction/verification.json)。这些材料包含在仓库中，不依赖外部研究即可复核本次提取。

## 2. 外部研究目录

早期调查保持外部材料身份；[sources.json](../research/sources.json)保留名称与原中英哈希，不包含原文和本机目录。有这些材料时应先复用证据，再为明确缺口补查源码。

- R01: ORCA 架构总调查 — `orca-architecture/ORCA_Architecture_Research.en.md` / `orca-architecture/ORCA_Architecture_Research.md`
- R02: Bot 协作附录 — `orca-architecture/appendices/bot-collaboration.en.md` / `orca-architecture/appendices/bot-collaboration.zh-CN.md`
- R03: 执行／上下文／记忆附录 — `orca-architecture/appendices/harness-memory-performance.en.md` / `orca-architecture/appendices/harness-memory-performance.zh-CN.md`
- R04: 最新 ORCA 能力证据 — `Bot-Subsystem-Deep-Study/contributions/orca.en.md` / `Bot-Subsystem-Deep-Study/contributions/orca.zh-CN.md`
- R05: 源码提取资产清单 — `Bot-Subsystem-Deep-Study/03-Asset-Catalog.en.md` / `Bot-Subsystem-Deep-Study/03-Asset-Catalog.zh-CN.md`

## 3. 可选哈希核验

若持有这些原始报告，将两个资料文件夹放在自行指定的目录下，再运行：

```sh
ORCA_RESEARCH_ROOT=/path/to/research npm run check:research
```

此可选命令要求真实外部文件，缺失或哈希变化均会失败；它不属于构建、运行或公开 CI。F 表示源码事实，I 表示工程推断，U 表示未验证。基线实机验收见仓库内独立报告。
