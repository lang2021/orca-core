# Orca Bot 独立基线：提取与验收
中文审核版 · V0.2.0 · 2026-12-30

## 1. 结果与证据用语

**独立 Bot 基线已能在不启动原 Orca 应用的情况下运行。** 新项目保留原 Bot 架构和原 orcad 宿主，没有换成新 Agent Loop 或缩减模拟器。实机测试使用隔离的新 Bot、配置及原生会话，复用已授权的现有 Agent 登录。原仓库在固定提交上保持干净。

**F** 表示复制源码、构建或实际执行直接证实；**I** 表示基于证据的工程解释；**U** 表示未验证。完整保留实现不等于全部外部集成均已实机运行。

F：原构建与生产测试缝检查通过；原 Node/CLI 类型检查通过；487 个测试文件完成，2,633 通过、0 失败、17 跳过。额外实机检查覆盖原终端 I/O、Codex/Pi 原生回合、上下文/记忆/技能使用、重启续聊、双成员 Group 结果、真实 Worker 委派/报告/唤醒及迁移目录后的原生执行。另行开启的真实 SQLite 文件锁测试见验证清单。

I：本轮保真优先的可交付边界是原 orcad 运行时及其构建/资源上下文；缩减中央注册或替换存储/适配器会引入新的验收问题，本轮未做这些缩减。

## 2. 基线与保留原则

| 项目 | 记录 |
|---|---|
| 来源 | 本地 `10_Active/orca`，Orca 1.4.214 |
| 提交 | `2449fc8b384324884618e0e44ce8f85995a8d721` |
| 原工作树 | 提取前后均干净 |
| 新项目 | 本地 `10_Active/orca-core`；开发树 `30_Workbench/orca-core-bot-slice` |
| 项目里程碑 | V0.2.0；保留 V0.1.0 两个并发叶模块 |
| 许可证据 | 原 MIT、版权 2026 Lovecast Inc.；保留内嵌及依赖各自声明 |
| 技术栈 | 原 TypeScript/Node/Bun/pnpm/原生模块、原 SQLite 与 Provider 适配器 |
| 工具链 | pnpm 12.18.0、Bun 1.5.0、原包 Node 24.22.3 |
| 实测 CLI | Codex 0.180.0、Pi 1.12.0 |
| 原运行产物 | `0.1.0+756228e9118e`；这是 Orca 自己的 orcad 内容版本，不是新项目版本 |

没有修改原仓库、原生 Agent Loop、生产 Bot 实现、数据库 schema、权限策略、完成策略或任务/消息算法。仅本地 Git 交付，没有创建远端仓库、推送或发布。

## 3. 提取实现与依赖闭包

[逐文件清单](../research/extraction/imported-files.json)记录 **33,247 文件、240,116,707 字节**，包括来源路径/哈希、当前哈希、分类和修改状态。只有一份复制的测试基础设施文件做了适配，其余导入文件均未修改。清单固定原提交和许可，并保留第三方独立声明。

| 保留分类 | 文件数 | 实现/依赖边界 |
|---|---:|---|
| Bot 领域 | 740 | `engine/src/main/bots/`：身份/控制器、Home 分配、创建/导入/模板、人格、记忆、自有/项目技能、会话、Work/Item、Group、自动化钩子、连接器与访问控制 |
| 编排领域 | 868 | `engine/src/main/runtime/orchestration/`：Run/Task/Dispatch、Worker 生命周期、授权、邮件、回执、恢复、DAG 与联邦 |
| 原生会话 | 1,772 | `engine/src/main/native-chat/`、`engine/src/main/runtime/agent-session/`：绑定、上下文、日志、Provider 生命周期、工具、队列准入及发布 |
| 共享/原宿主设施 | 20,832 | 共享契约、构造/RPC、Provider/账号发现、工作区/目录/文件系统、存储、daemon/进程/线程/原生服务及所需 preload/renderer 契约 |
| 原宿主测试上下文 | 3,050 | 原宿主类型检查与回归图需要的测试/辅助文件；不是全部都执行过 |
| 原移动端构建上下文 | 4,590 | 原 `mobile/`；原 orcad 打包器要求通过校验的移动 Web manifest 与资源 |
| 构建/原生/资源/根上下文 | 1,395 | 原配置、锁文件、工作区定义、原生源码、插件/技能/资源及元数据 |

以上标签互斥，不意味着 20,832 个宿主文件全部为 Bot 专用，也不代表最小闭包；较宽的注册/构建上下文是有意保留，后续裁剪另立任务。

[AST 依赖图](../research/extraction/source-closure.json)追踪 Bot/编排/原生会话种子、实际保留的 main/CLI 类型检查上下文、字面量动态导入、导出和类型导入，解析工作区源码条件及别名，共 **25,159 成员、118 外部 specifier、0 未解析字面量导入**，没有深度截断。先复用既有研究，源码读取仅用于具体提取、打包、API 或失败问题。

[锁依赖清单](../research/extraction/dependency-lock-closure.json)保留两份原冻结锁文件的每个 YAML 文档，包括 importer/package/传递 snapshot 及策略信息，不凭表面直接依赖手工删包。

[运行闭包](../research/extraction/runtime-closure.json)补充 **33 个原子入口**、资源文件哈希、固定 Node、2 处静态 URL 资源和 15 个非字面量位置：

- 七处 `require(...)` 是历史规划文件中的本地函数调用，不是模块加载。
- 三处加载测试生成/本地模块，随测试保留。
- 插件编辑检查加载打包的 `resources/plugins/declarative/orca-test-hooks.mjs`，保留原 runtime/testing/register 资源。
- 原 launcher 加载旁边的 boot 文件。
- 插件 Worker 按原扩展契约加载用户安装的插件入口。
- 两处可选语音路径按原模块契约加载用户安装/下载的后端。

用户安装的 Agent CLI、插件、语音模型/后端和授权远程服务是原运行前提，不是需要重建的缺失源码。原 node-pty、文件观察器、日志锁、Provider/进程辅助程序、浏览器/ripgrep 资源及子入口继续受原打包检查约束。

## 4. 实际保留的模块边界

| 能力 | 源码入口/实现 | 保留的直接依赖 |
|---|---|---|
| 身份/配置 | `engine/src/main/bots/core/bot-controller-store.ts`、`create/bot-new-record.ts`；`bots.create/update/list` | Bot DB Worker、原注册/目录/事件、Home 分配和共享 schema |
| Home/上下文隔离 | `engine/src/main/bots/workspaces/bot-home.ts`、`core/bot-home-allocation.ts` | 配置根、持久/条件文件写入、目录工作区及调用者 scope |
| 人格/记忆 | `engine/src/main/bots/soul-memory/`；`bots.memory.edit/history/undo/forget` | SOUL.md/MEMORY.md、历史 DB、回合末协调及后台整理 |
| 技能 | `engine/src/main/bots/skills/bot-own-skills.ts`、`bot-skill-projects.ts` 及复制恢复模块 | 原扫描器、真实路径检查、链接/复制策略、包适配与文件观察 |
| 原生会话/模型/工具 | `engine/src/main/native-chat/`、`engine/src/main/runtime/agent-session/` | 原 Codex/Pi/其他适配器、模型/账号目录、命令执行与日志 Worker |
| 上下文/Token 所有权 | 原会话 context/options/turn records 与 Bot 提示构建 | Provider 原生历史、原压缩/代际/缓存策略；没有替换式二次上下文引擎 |
| 委派/消息 | `engine/src/main/runtime/orchestration/`、RPC `methods/orchestration/` | 原事务、授权/栅栏、Task/Dispatch 存储、Worker 启停、邮件唤醒和持久回执 |
| Group 协作 | `engine/src/main/bots/groups/`、RPC `methods/bots/groups/bot-groups.ts` | 原成员会话绑定、房间/线程存储、回合日志索引、路由/续跑及 Worker/邮件集成 |
| 生命周期/恢复/结果 | 原会话生命周期、Worker 终止/释放、配置 writer 与日志 | 固定运行时、进程/线程辅助、SQLite 及原通知/发布顺序 |
| 定时/学习/连接器 | 原 Bot automations/look-around/tidy/connectors 及共享宿主依赖 | 原调度、账号、网络和工具设施；外部前提不变 |

每一行的真实文件与依赖见源码图及清单。本轮最小的**已验证可部署边界**是原服务产物加旁边固定 Node，不是表格中的任意单行；没有将某行宣称为独立 npm 库。

## 5. 已验证运行行为

```mermaid
sequenceDiagram
 participant Owner as 配对所有者测试客户端
 participant Host as 提取后的 orcad
 participant Bot as 原 Bot/会话层
 participant Agent as 真实 Codex/Pi
 Owner->>Host: bots.create / bots.session.start
 Host->>Bot: 预留 Home、持久身份、绑定会话
 Owner->>Host: 带请求身份的 agent.send
 Host->>Agent: 原上下文和原生提交
 Agent->>Agent: 用工具读取指定样例
 Agent-->>Host: 日志事件、回合结束
 Host-->>Owner: agent.wait done/success 与 agent.read
 Note over Host,Bot: 宿主重启
 Owner->>Host: 列表/读取及续聊
 Host->>Agent: 恢复原生会话
 Agent-->>Owner: 前一轮的随机值
```

每个 Bot 拥有不同的随机人格、记忆、技能标签和文件值，提示不提供这些值。断言助手结果包含四项，并存在已完成的原生工具事件，因此证明实际使用，不只是生成文件。通过原 RPC 查询记忆历史，通过 `bots.skillProjects.scan` 发现技能，重启后身份/历史保持。两个 Bot 的记忆文件只含自身标签。文件夹分离并非 OS 沙箱。

原本地 CLI 调用者不能创建 Bot，实测被拒；测试通过原配对 offer/shared-control 客户端以人类身份创建，保留所有者边界。原参数 `takingOver:true` 避免首次无关问候。`agent.send` 带原请求身份，再用准入回执调用 `agent.wait`。没有绕过或削弱权限。

Group 测试明确设为 `all`，准入两个不同成员会话，要求两个原生回复都含新标签且结果成功，重启后重新读取。原默认单成员策略被观察并保留。

委派测试要求协调者只使用**提取项目的打包 CLI**，启动一位真实 Codex Worker 读取新文件值；父任务提示中没有该值。原 `worker_done` 邮件唤醒协调者。只读数据库核验确认：

- 唯一匹配 Task 为 `completed`，结果来源 `worker_report`、结果 `succeeded`。
- 对应 Dispatch 为 `completed`，绑定不同的 Worker 会话。
- Worker 为 `succeeded`，阶段 `settled`。
- 匹配的 `worker_done` 已送达，Task/Dispatch ID 对应。
- 存在持久 mutation 回执；本次隔离运行观察到七条。
- 原 Worker 设置报告准入模型 `gpt-6.1-sol`、effort `medium`。
- Worker 日志含已完成的 read 工具，与协调者口头描述独立。

原终端 smoke 创建测试专属工作区/PTY，检查真实随机值命令输出与 CLI 往返并清理。迁移测试复制原运行产物与旁边固定 Node 到另一目录，以该目录为 cwd，创建新 Bot、真实工具/模型往返，并验证重启持久化。没有启动原 Orca 桌面进程。

## 6. 适配与已解决失败

| 发现 | 确认原因 | 处理/边界 |
|---|---|---|
| 首轮 OAuth 测试找不到客户端元数据 | JSON 通过文件读取而非字面量导入 | 保留原 `engine/docs/site/public/docs/oauth/client-metadata.json` |
| 原 orcad 打包拒绝继续 | 缺少验证后的 mobile-web manifest/资源 | 保留原移动端构建上下文、安装/postinstall/web 构建，不绕过保护 |
| 系统 Node 迁移测试失败 | Node 24.15 SQLite 行为不同于原固定运行时 | 改用附带 Node 24.22.3，迁移测试通过 |
| 模型目录测试丢失带 NUL 的键 | Bun SQLite 文本读取截断；固定 Node 正常 | 只改一份原测试路由，将该文件加入原 Node 池；生产实现不变 |
| 迁移后的 `.js` 被当成 ESM | 新父包 `type: module`，原服务文件为 CommonJS | 生成产物 `package.json` 的 `type: commonjs`，保留原文件名与 launcher |
| opt-in 日志锁测试初次缺开发辅助程序 | 原服务打包把辅助程序放在产物而非源码测试位置 | 测试前调用原 `build-journal-file-lock.mjs` |

新增项目胶水包括构建命令、明确两 Worker 的测试选择、公开传输/验收助手、清单、来源检查与文档。生产 Bot/运行源码不变。原 API 曾拒绝无请求身份的发送及 Agent 发起的创建，测试助手改为遵循原契约，没有改服务。

观察到一位 Worker 在 `worker_done` 已结算后，尾部原生回复在重启前后中断；原生日志报告中断/拒绝重连，但 Task/Dispatch/Worker/邮件仍成功结算。这证明**任务完成与原生最终助手回复是不同状态**，不代表任意执行中 Provider 都可无缝恢复；测试不重发不确定任务。

## 7. 可复现验证与门禁

参阅 [README 命令](../README.md)、[统一门禁](../ci/check.sh)、[verification.json](../research/extraction/verification.json)。根检查验证所有导入当前哈希、未改文件与来源哈希相等、闭包成员存在、字面量未解析为零、子入口数、动态分类、双语结构/链接及并发叶模块；不能替代编译或实机执行。

`test:subsystem` 显式选择 bots、orchestration、native-chat、runtime agent-session、Bot RPC、Agent-conversation RPC 中现有测试，排除性能测试、最多两 Worker，并拒绝测试选择缩减或实际执行数不匹配。通过的一轮完整执行 487 文件；17 个原跳过项列在验证记录中，不计通过。包含 Linux/WSL/大小写敏感文件系统、功能关闭的共享宿主行为，以及另行开启原开关并构建辅助程序验证的真实原生日志锁。

完整私有日志、临时配置、原生转录和配对信息留在被忽略的 `.local`。提交证据经过脱敏，绑定源码/锁哈希、原产物身份、平台与实际命令。模型仍有不确定性；随机文件值与持久状态/工具断言使成功具有证据意义，但不声称 Provider 行为确定或 Token/缓存性能更优。

## 8. 缺失能力、未验证路径与停止条件

F：未有意删除或替换生产 Bot 能力。未将原桌面应用壳、完整无关网站/云服务部署和其他产品入口分别交付为可运行产品；必要的契约/构建上下文保留，原移动 Web 运行包保留。此处 Bot 操作通过原服务/CLI/配对客户端完成。

U：其他 Provider/账号切换、真实远端/联邦/团队节点、SaaS/OAuth 实际服务审批、定时主动行为、后台记忆整理/学习模型调用、语音后端/模型下载、桌面窗口/电脑专属集成、Linux/Windows 执行、每个指令点崩溃和任意网络/Provider 故障。保留原实现及适用前提，但本轮不称其已实机验收。没有做 Token、缓存命中、吞吐或内存效率压测。

对已演示的 **macOS arm64 独立 Bot 基线**没有已知未解决阻塞。上述外部/平台情况属于待验收范围，不是静默删除的能力。更小库边界、替换运行时、依赖裁剪、新界面或编排优化留待后续里程碑。本轮在源码审查和本地集成后停止。
