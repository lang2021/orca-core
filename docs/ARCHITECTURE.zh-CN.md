# 独立 Bot 架构
中文审核版 · V0.2.0

## 1. 已实现的所有权

原入口 `engine/src/main/orcad/main.ts` 启动原版运行时服务，`engine/src/main/runtime/construction/` 装配 Bot 与编排槽；RPC 注册继续调用共享工作区、持久化、权限和 Agent 基础设施。Bot 子系统拥有身份与 Home 状态；原会话层及 Provider 拥有原生 Agent/会话/日志状态。Task、Dispatch、Worker 生命周期、邮件与投递回执在原编排数据库中保持独立。

```mermaid
flowchart LR
 Client[原 CLI 或配对应用客户端] --> RPC[原 RPC 授权与注册]
 RPC --> Bots[Bot 身份、Home、人格、记忆、技能]
 Bots --> Sessions[原生会话与日志]
 Sessions --> Native[Codex / Pi / 其他原适配器]
 RPC --> Orch[Task / Dispatch / Worker / Mail / Group]
 Orch --> Sessions
 Orch --> DB[(原 SQLite 存储)]
 Bots --> DB
 Sessions --> DB
 Native --> Model[Provider 拥有的模型与工具循环]
```

## 2. 实际执行链

所有者配对 → `bots.create` → 原 Home 预留、脚手架及身份登记 → `bots.session.start` → 原会话绑定 → 有请求 ID 的 `agent.send` 准入 → 原生 Agent → 工具 → 日志/回合结束 → `agent.wait` 完成回执。创建通过原配对人类客户端；本地 CLI 创建仍会被拒绝，与 Orca 一致。测试用原参数 `takingOver:true` 避免无请求的首次问候。

协调者原生工具 → 原打包 CLI → `worker-start` → 原 Run/Task/Dispatch 及原生 Worker 会话 → Worker 读文件 → `worker_done` → 持久 Task 结果、Dispatch 完成、Worker 结算、邮件 → 协调者唤醒并汇报。实机数据库检查确认是独立记录，而非助手口头声称委派。

创建 Group → 明确设置 `all` 回复策略 → 两个原成员会话 → 各自原生回合 → 持久回复/结果 → 重启后读取。默认 Group 策略只选择一位成员，并非默认广播。

## 3. 保留的闭包

Bot 740 文件，编排 868，native-chat/agent-session 1,772，共享/宿主设施 20,832，宿主测试 3,050，移动端构建上下文 4,590，构建/原生/资源/根上下文 1,395。这是互斥清单标签，并非可独立部署模块或最小依赖测量。原宿主注册和打包约束导致较宽保留，本轮不声称依赖已最小化。

静态导入、原锁依赖图、子入口与资源打包需要结合判断。非字面量插件导入保留为原扩展点；语音后端和模型仍是可选运行下载。七处名为 `require` 的本地函数调用不是模块加载；测试生成的动态模块另行分类。机器清单包含全部路径及哈希。

## 4. 适配与安全边界

所有复制的生产实现均未修改。只在一份原测试路由文件中把模型目录持久化测试加入原 Node 池，原因是 Bun 会截断带 NUL 分隔符的 SQLite 文本键；测试使用附带 Node，不使用较旧系统 Node。生成的产物 `package.json` 设置 CommonJS，让原服务/Worker 文件名在 ESM 父目录下保持原语义。新增根脚本只驱动原构建、类型检查、测试、运行入口及公开传输。

Home 文件夹提供上下文分离，并非操作系统沙箱。现有 Agent 凭据和原生历史仍由原 Provider 工具持有；私有 `.local` 测试产物被忽略。没有替换原仓库、私人 Bot 数据、原应用进程、Provider 账号配置或 Agent Loop；外部 Provider 调用不属于本地数据库事务。
