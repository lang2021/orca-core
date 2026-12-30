# ORCA Core
中文审核版 · V0.1.0 · 对应英文正式版

独立的本地 ORCA 核心能力提取项目，面向 Bot／会话／编排复用。初始来源为 ORCA 1.4.214，固定提交 `2449fc8b384324884618e0e44ce8f85995a8d721`。

首批交付是项目基础及两个未改动并发叶子，不是完整 Bot 平台。Codex／Pi 适配、持久任务／尝试、邮件、上下文回执及恢复属于后续提取边界，尚未证明能够独立使用。

## 1. 阅读入口

- [架构及所有权](docs/ARCHITECTURE.zh-CN.md)
- [能力地图及真实状态](docs/FEATURE_MAP.zh-CN.md)
- [提取顺序及决策门槛](docs/EXTRACTION_PLAN.zh-CN.md)
- [既有研究索引](docs/RESEARCH_INDEX.zh-CN.md)
- [经验](docs/LESSONS.zh-CN.md)、[项目协议](AGENTS.zh-CN.md)、[变更记录](CHANGELOG.zh-CN.md)
- [复制源码来源](research/provenance.json)、[第三方声明](THIRD_PARTY_NOTICES.zh-CN.md)

## 2. 验证

需要 Node.js 24.15 或更新版本及 npm；无需安装依赖或 provider 账号。运行 `npm run check` 或 `sh ci/check.sh`，检查源码来源、本地文档结构及并发行为样例。`npm run check:research` 额外核对本机报告哈希，依赖原研究路径。原生 TypeScript 去类型不执行类型检查；后续选定运行时边界后补充相应类型／构建检查。

## 3. 当前代码

`src/concurrency/index.ts` 导出复制的按键操作／drain 函数及 PrioritySemaphore。样例覆盖同 key 顺序、跨 key 前进、错误隔离、稳定尾 drain、动态优先级、重复释放幂等及取消移除。尚无数据库或原生 Agent 执行；使用前以能力地图为准。

## 4. 位置及许可

正式项目：`/Users/marsdrifter/My_Digital_Vault/Nexus/10_Active/orca-core`。初始化工作树：`/Users/marsdrifter/My_Digital_Vault/Nexus/30_Workbench/orca-core-bootstrap`。仅本地 Git，来源仓库不变。初始会话记录目录是 `/Users/marsdrifter/Documents/ChatGPT/bots`，初始化命令使用明确工作树路径；附加工作树不等于默认 cwd 已改变。

本项目自写材料保持私有（`UNLICENSED`），未选择项目分发许可证。两个导入 ORCA 文件保留 `licenses/ORCA-MIT.txt` 中上游 MIT 声明；没有导入 ALMA／OpenBot 代码。
