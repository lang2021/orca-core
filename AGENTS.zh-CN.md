# ORCA Core 项目协议
中文审核版 · V0.2.0 · 对应英文正式版

1. 已批准的完整纵向切片计划取代旧轻量／暂缓范围。开展相关工作前读 [README](README.md)、[能力地图](docs/FEATURE_MAP.md)及[研究索引](docs/RESEARCH_INDEX.md)。复用既有调查；仅为明确缺口、矛盾、版本变化或提取核验补查 donor 源码，并说明原因。
2. ORCA 是 `research/provenance.json` 固定 SHA 的只读来源。修改落在本仓库和已登记工作树；遵循继承的本地 Git／工作树协议，初始化不包含远端发布。
3. 分开身份、原生会话绑定、Task、Attempt、Worker、Delivery；保留明确未知、权威检查及本地事务边界。原生运行时继续拥有模型／工具循环。
4. 每份复制源码在 `research/provenance.json` 或其 `engine_manifest` 记录原路径、固定 SHA、哈希、修改状态及许可声明。本次批准完整纵向切片，保留原实现及必需运行时／账号／界面基础设施，不为减依赖简化或重设计。已有并发叶子继续独立。
5. 实现或来源变化运行 `npm run check`。`ci/check.sh` 另执行原构建、Node/CLI 类型检查、子系统/原生日志锁测试及真实运行 smoke；真实账号验收单独显式运行 `npm run accept:live`。本机研究引用完整性运行 `npm run check:research`；它不是运行时验收。
6. 英文文档配套 `.zh-CN.md` 审核稿。行为变化同步能力状态及验证证据，区分源码事实、工程选择、未验证行为。
7. 工作树、版本和本地集成遵循全局规则。本次批准使用现有本机 Agent 登录，在隔离新会话／工作区进行真实功能验收。个人 Bot 状态／已有对话及来源保持不变；不开展基准或优化。
