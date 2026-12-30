# ORCA Core 项目协议
中文审核版 · V0.1.0 · 对应英文正式版

1. 开展相关工作前读 [README](README.md)、[能力地图](docs/FEATURE_MAP.md)及[研究索引](docs/RESEARCH_INDEX.md)。复用既有调查；仅为明确缺口、矛盾、版本变化或提取核验补查 donor 源码，并说明原因。
2. ORCA 是 `research/provenance.json` 固定 SHA 的只读来源。修改落在本仓库和已登记工作树；遵循继承的本地 Git／工作树协议，初始化不包含远端发布。
3. 分开身份、原生会话绑定、Task、Attempt、Worker、Delivery；保留明确未知、权威检查及本地事务边界。原生运行时继续拥有模型／工具循环。
4. 每份复制源码在 `research/provenance.json` 记录原路径、固定 SHA、哈希、修改状态及许可声明。优先经过验证的复制或窄端口，不搬宽大门面。并发叶子不得引入运行时／账号／界面域。
5. 实现或来源变化运行 `npm run check`。CI 使用 `ci/check.sh` 同一门禁。本机研究引用完整性运行 `npm run check:research`；它不是运行时验收。
6. 英文文档配套 `.zh-CN.md` 审核稿。行为变化同步能力状态及验证证据，区分源码事实、工程选择、未验证行为。
7. 工作树、版本和本地集成遵循全局规则。本协议不授权修改真实 Bot、迁移会话、调用付费模型或联系其他 Agent。
