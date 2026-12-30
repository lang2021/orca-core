# ORCA Core

**将 Orca 的 Bot 子系统完整提取为独立运行时，为自主 Bot 平台开发提供基础。**

[English — 正式版](README.md) · [简体中文 — 审核稿](README.zh-CN.md) · [架构](docs/ARCHITECTURE.md) · [验证报告](docs/STANDALONE_BASELINE.md)

[![MIT 许可](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![源码检查](https://github.com/lang2021/orca-core/actions/workflows/ci.yml/badge.svg)](https://github.com/lang2021/orca-core/actions/workflows/ci.yml)

ORCA Core 将 Orca 的 Bot 身份、原生 Agent 适配器、会话、记忆、技能、消息与编排保留为可以独立构建的纵向切片，使用原版 `orcad` 宿主运行，不需要启动原 Orca 桌面应用。

项目面向希望理解、复用或扩展成熟 Bot 架构的开发者。首个版本优先保留行为并建立可验证基线，保留原基础设施和构建上下文；依赖缩减留待后续。

## 1. 包含哪些能力

- **持久 Bot：** 身份、配置、独立 Home、人格、对话和生命周期。
- **原生 Agent 执行：** 保留 Codex、Pi 及其他上游适配器，由原生运行时拥有模型/工具循环和原生历史。
- **记忆与技能：** 原记忆历史/协调、技能发现、同步及恢复机制。
- **持久工作编排：** 区分 Run、Task、Dispatch、Worker，保留权限/授权检查、结果回执和重启状态。
- **消息与协作：** Worker 委派、`worker_done` 报告、协调者唤醒、Group 房间和成员会话。
- **可追溯提取：** 固定上游提交、逐文件哈希、依赖图、进程/资源清单和可复现验收脚本。

Codex 和 Pi 已用于真实验收；其他 Provider、连接器和远程协作实现保留，验收限制列在下文。

## 2. 快速开始

### 环境要求

已验证平台为 **Apple Silicon Mac**。保留其他平台分支，但本项目尚未完成对应平台验收。

| 要求 | 说明 |
|---|---|
| Node.js | 24.x 中的 24.15 或更新版本；构建产物和 Node 测试池使用原固定 Node 24.22.3 |
| Corepack | 在 `PATH` 中可用；由上游包选择 pnpm 12.18.0 |
| 原生工具链 | Xcode Command Line Tools，以及上游原生构建所需的 Python/CMake 等工具 |
| 网络 | 下载原冻结包依赖和固定运行时 |
| Agent CLI 与登录 | 实际 Agent 执行需要；基线使用 Codex 0.180.0 和 Pi 1.12.0 |

Bun 1.5.0 随原依赖安装准备。Agent 可执行程序与凭据属于外部前提，不包含在仓库中。安装依赖与生成资源占用的空间会明显大于源码检出。

```sh
git clone https://github.com/lang2021/orca-core.git
cd orca-core

npm run setup
npm run build
npm start
```

`setup` 安装两份原冻结依赖图并准备 Bun/esbuild；`build` 执行原工作区、移动端资源生成和 orcad 打包。保留移动端构建上下文，是因为原打包器要求校验后的 Web manifest 和资源。

默认运行配置位于项目内 `.local/runtime`。启动输出提供连接与配对信息，按 **Ctrl-C** 停止。在另一终端运行：

```sh
npm run cli -- status --json
```

可用 `ORCA_SLICE_USER_DATA` 明确指定其他配置目录，服务和 CLI 必须使用相同值。

Bot 创建沿用原 **所有者/配对接口**，Agent 本地 CLI 按原设计会被拒绝创建。本仓库提供运行时、原 API 和可执行验收客户端，不另造桌面 UI。[真实 Bot 验收脚本](scripts/acceptance-bots.mjs)展示配对、创建、记忆、技能和原生对话。

## 3. 架构

```mermaid
flowchart LR
    Client[CLI / 配对所有者客户端] --> RPC[原 RPC 和授权]
    RPC --> Bot[持久 Bot 身份与 Home]
    Bot --> Context[人格 / 记忆 / 技能]
    Context --> Session[原生会话与日志]
    Session --> Agent[Codex / Pi / 上游适配器]
    RPC --> Work[Run / Task / Dispatch / Worker]
    Work --> Session
    Work --> Mail[持久邮件 / 结果 / 唤醒]
    Mail --> Session
    Bot --> DB[(原持久化)]
    Work --> DB
    Session --> DB
```

Bot 是持久身份，Worker 是执行资源；原生回合结束与 Task 被持久接受为完成是不同状态。原生运行时拥有 Agent Loop，Orca 拥有 Bot 身份、编排、路由、授权与持久化，提取后保留这些边界。

保留 **33,247 个上游文件**、**25,159 个源码图成员**、**33 个子进程入口**及原锁文件。这些数字说明保留边界，不代表代码已经最小化。参阅[架构](docs/ARCHITECTURE.md)及 [22 项能力地图](docs/FEATURE_MAP.md)。

## 4. 验证

V0.2.0 运行基线经过真实执行、编译与源码分析；V0.2.1 在不改变 Bot 实现的前提下完成公开发布准备。

| 检查 | 基线结果 |
|---|---|
| 原构建与生产测试缝检查 | 通过 |
| 原 Node/CLI 类型检查 | 通过 |
| 子系统回归 | 487 文件，**2,633 通过**、0 失败、17 个原跳过项 |
| opt-in 原生 SQLite 锁测试 | 单独 1 项通过 |
| 独立宿主、配对、真实 PTY/CLI I/O | 通过 |
| 真实 Codex/Pi Bot | 人格、记忆、技能及工具断言通过 |
| 重启续聊 | 检查实际续聊回复及持久身份/历史 |
| 双 Bot Group | 两个原生成员结果重启后保留 |
| 真实委派 Worker | 检查 Task/Dispatch/Worker 结算、报告送达与协调者唤醒 |
| 迁移运行目录 | 复制产物后完成真实 Bot 回合及重启 |

复现检查：

```sh
# 不需要 Agent 登录：
npm run check
npm run build
npm run typecheck
npm run test:subsystem
npm run test:native-lock
npm run test:runtime

# setup 后运行本机构建/类型/测试/运行门禁：
sh ci/check.sh

# 使用现有 Agent 登录，可能产生 Provider 用量：
npm run accept:live
```

真实验收新建测试专属配置和会话，不针对已有私人 Bot；日志和配置留在被忽略的 `.local/`。GitHub Actions 执行不需要依赖安装的源码/来源/文档检查；原生和真实账号验收继续由明确的本机命令执行。

[完整报告](docs/STANDALONE_BASELINE.md)和[机器验证记录](research/extraction/verification.json)说明证据及原跳过项。这是基线记录，不代表所有环境和 Provider 都已运行。

## 5. 范围与当前限制

**已验收：** macOS arm64 独立基线及上表列出的路径。

**保留但尚未完整实机验收：** 其他 Agent Provider/账号切换、远端/联邦/团队节点、真实 SaaS 连接器授权、定时主动行为、后台记忆整理/学习调用、语音下载、桌面专属集成、Linux/Windows 执行。

Home 只分离上下文，不是 OS 沙箱；Worker 报告成功不意味着最终原生回复未中断。不声称吞吐、Token、缓存命中或内存效率提升。V0.2.1 的公开发布不重设计运行时，也不裁剪依赖。

## 6. 仓库导览

```text
engine/                 原 Bot、Agent、编排及宿主/构建依赖
src/concurrency/        两个未改的独立并发工具
scripts/                安装、构建、来源及运行验收入口
ci/check.sh             本地共享工程门禁
.github/workflows/      公开源码/来源检查
docs/                   英文正式版与中文审核版架构/验收文档
research/extraction/    源码、依赖、进程/资源和验证清单
licenses/               保留的上游许可声明
```

建议阅读：

- [架构与所有权](docs/ARCHITECTURE.md)
- [能力地图](docs/FEATURE_MAP.md)
- [提取与验收报告](docs/STANDALONE_BASELINE.md)
- [导入源码来源](research/extraction/imported-files.json)
- [运行/资源闭包](research/extraction/runtime-closure.json)
- [工程协议](AGENTS.md)
- [变更记录](CHANGELOG.md)

历史外部研究按名称和哈希登记在[研究索引](docs/RESEARCH_INDEX.md)，克隆、构建或运行本项目不需要这些外部文档。

## 7. 上游与许可

本独立提取基于 [stablyai/orca](https://github.com/stablyai/orca) **1.4.214**，固定于 [2449fc8b384324884618e0e44ce8f85995a8d721](https://github.com/stablyai/orca/tree/2449fc8b384324884618e0e44ce8f85995a8d721)。没有修改原仓库，生产实现保持原样；只适配一份上游测试池路由文件，并为产物生成明确 CommonJS 边界。

项目自有代码和文档采用 [MIT 许可](LICENSE)。Orca 原 **Copyright 2026 Lovecast Inc.** 与 MIT 声明保留于 [licenses/ORCA-MIT.txt](licenses/ORCA-MIT.txt)及 [engine/LICENSE](engine/LICENSE)。内嵌包与其他依赖保留各自许可，参阅[第三方说明](THIRD_PARTY_NOTICES.md)。

贡献应保留原生 Agent/编排契约，同步相关来源和验证，并保持英文与中文审核稿一致；提交 PR 前运行与改动相关的检查。
