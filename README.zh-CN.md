# ORCA Core — 独立 Bot 纵向切片
中文审核版 · V0.2.0

在原版 `orcad` 宿主上独立提取 Orca 的完整 Bot 纵向切片。来源：Orca 1.4.214，提交 `2449fc8b384324884618e0e44ce8f85995a8d721`。原仓库未修改，没有加入 ALMA/OpenBot 实现。

## 1. 运行和验证

本轮已验证环境为 macOS arm64，需要 Node 24、Corepack、原生编译工具链，以及下载固定依赖和运行时的网络条件。原包固定 pnpm 12.18.0 和 Bun 1.5.0。运行时及 Node 测试池使用原包附带的 Node 24.22.3。其他系统的源码分支保留，但尚未完成平台验收。

```sh
npm run setup
npm run build
npm run check
npm run typecheck
npm run test:subsystem
npm run test:runtime
# 使用现有 Agent 账号，新建测试专属配置与会话：
npm run accept:live
# 持续运行的宿主，Ctrl-C 停止：
npm start
# 在另一个终端运行：
npm run cli -- status --json
```

默认配置目录是 `.local/runtime`，可用 `ORCA_SLICE_USER_DATA` 明确指定其他目录。测试不读取或修改私人 Bot 对话。Agent 登录及其原生会话文件仍是外部运行前提，与 Orca 原设计一致。实机测试会调用已有授权模型服务，因此不纳入无人值守 CI。

`setup` 用原版冻结锁安装依赖并禁用生命周期脚本，再执行原版 Bun/esbuild rebuild。`build` 使用原工作区、移动端 postinstall/web 构建和 orcad 打包入口，只给产物增加生成的 CommonJS `package.json` 边界。`sh ci/check.sh` 串联来源检查、构建、Node/CLI 类型检查、子系统测试和原版真实终端 smoke；新检出目录先执行 setup。

## 2. 提取内容

`engine/` 保留 33,247 个来源文件，包含 Bot 身份、Home、Persona、记忆、技能、原生 Agent 适配与日志、Task/Dispatch/Worker、邮件、群组、权限、持久化、生命周期及其宿主和构建依赖。源码图有 25,159 个成员，字面量导入未解析项为零，保留 33 个子进程入口，并单独登记动态加载和资源。这是保留原宿主的完整纵向切片，尚未缩减为最小库。

没有重写 Bot 实现或 Agent Loop；保留模型与工具的所有权、不确定结果、权限门槛、Worker 结果结算及自动唤醒语义。早期独立并发叶模块仍保留并通过测试。

## 3. 证据与限制

参阅[交付报告](docs/STANDALONE_BASELINE.md)、[能力地图](docs/FEATURE_MAP.md)、[架构](docs/ARCHITECTURE.md)和[验证记录](research/extraction/verification.json)。[逐文件来源](research/extraction/imported-files.json)、[源码依赖图](research/extraction/source-closure.json)、[运行资源清单](research/extraction/runtime-closure.json)、[原版完整锁依赖图](research/extraction/dependency-lock-closure.json)用于复查边界。

已验证：原版构建、Node/CLI 类型检查、487 个测试文件（2,633 通过、17 跳过）、真实终端 I/O、真实 Codex/Pi Bot 回合、Persona/记忆/技能读取、完成回执、重启续聊、双成员 Group 路由与结果、真实委派 Worker 的结算/报告/唤醒，以及迁移运行目录后的原生执行。这不等于全部 Provider、SaaS 连接器、远端节点、操作系统和桌面专属集成都完成验收；代码保留，前提和未验证路径另行标明。

## 4. 项目与许可

本地主仓库：`~/My_Digital_Vault/Nexus/10_Active/orca-core`；实现工作树：`~/My_Digital_Vault/Nexus/30_Workbench/orca-core-bot-slice`。若聊天 cwd 仍为 `~/Documents/ChatGPT/bots`，相关命令必须显式指定实际目录。本轮未授权远端发布。

项目自有文件保持私有（`UNLICENSED`）。Orca 代码保留 [MIT 声明](licenses/ORCA-MIT.txt)及 `engine/LICENSE`；内嵌与第三方依赖保留各自声明，参见[第三方说明](THIRD_PARTY_NOTICES.md)。后续依赖缩减和优化不属于本里程碑。
