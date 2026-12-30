# Bot 能力地图
中文审核版 · V0.2.0

## 1. 证据层级

实机证据与源码保留是不同结论。`regression` 表示原自动测试；`retained-not-live-qualified` 表示源码保留但未完成外部集成验收。地图对应 [capabilities.json](../research/capabilities.json)，参见[基线报告](STANDALONE_BASELINE.md)。

## 2. 能力

| ID | 能力 | 状态 | 入口 | 验证 |
|---|---|---|---|---|
| C01 | 按键串行 | verified-leaf | [src/concurrency/keyed-serialized-operations.ts](../src/concurrency/keyed-serialized-operations.ts) | 并发行为样例 |
| C02 | 优先级准入 | verified-leaf | [src/concurrency/priority-semaphore.ts](../src/concurrency/priority-semaphore.ts) | 并发行为样例 |
| C03 | Bot 身份、配置与 Home | live-and-regression | [engine/src/main/bots](../engine/src/main/bots) | 真实创建、原脚手架、重启后列表 |
| C04 | 人格与动态指令 | live-and-regression | [engine/src/main/bots/soul-memory](../engine/src/main/bots/soul-memory) | 人格标签、记忆/技能/工具实测及原回归 |
| C05 | 工作区与上下文分离 | live-and-regression | [engine/src/main/bots/workspaces](../engine/src/main/bots/workspaces) | 独立 Home 和记忆标签；不是 OS 沙箱 |
| C06 | 原生会话绑定与续聊 | live-and-regression | [engine/src/main/runtime/agent-session](../engine/src/main/runtime/agent-session) | Codex/Pi 新会话、重启、前轮随机值续聊 |
| C07 | 模型、工具与适配器 | live-and-regression | [engine/src/main/native-chat](../engine/src/main/native-chat) | Codex/Pi 真实文件工具；其他适配器保留但未实机验收 |
| C08 | 工具权限与调用者授权 | live-and-regression | [engine/src/main/runtime/rpc/methods/bots/access](../engine/src/main/runtime/rpc/methods/bots/access) | CLI 创建被拒、原配对所有者成功及原测试 |
| C09 | 上下文代际、压缩和缓存 | regression | [engine/src/main/native-chat](../engine/src/main/native-chat) | 原 native-chat 回归；不作 Token/性能结论 |
| C10 | 长期记忆与历史 | live-and-regression | [engine/src/main/bots/soul-memory](../engine/src/main/bots/soul-memory) | RPC 修改/历史、模型读取、持久化及历史回归 |
| C11 | 技能发现与同步 | live-and-regression | [engine/src/main/bots/skills](../engine/src/main/bots/skills) | 自有技能扫描/使用及原复制恢复回归 |
| C12 | 任务/派发/Worker 委派 | live-and-regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | 真实 Codex Worker；独立 Task/Dispatch 完成、Worker 成功结算 |
| C13 | 邮件路由、结果报告与唤醒 | live-and-regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | worker_done 送达、持久回执、协调者自动唤醒 |
| C14 | 并发、队列与竞态 | regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | 原 Task/Dispatch 竞态/不变量及会话测试；未压测 |
| C15 | Group 房间与多 Bot 回复 | live-and-regression | [engine/src/main/bots/groups](../engine/src/main/bots/groups) | 明确 all 模式、双成员原生回合、重启后结果 |
| C16 | 回合完成与自动续跑 | live-and-regression | [engine/src/main/runtime/agent-session](../engine/src/main/runtime/agent-session) | agent.wait 完成/成功、真实 Worker 邮件唤醒及原回归 |
| C17 | 持久化与重启恢复 | live-and-regression | [engine/src/main/persistence](../engine/src/main/persistence) | 原终端/运行 smoke；真实 Bot/会话/群组/任务重启状态 |
| C18 | 不确定、取消与失败状态 | regression | [engine/src/main/runtime/orchestration](../engine/src/main/runtime/orchestration) | 原故障/竞态测试；原生尾回复中断不撤销已结算 Task |
| C19 | 日志与诊断 | live-and-regression | [engine/src/main/native-chat/agent-session-journal](../engine/src/main/native-chat/agent-session-journal) | 原日志/RPC 回执和私有宿主日志；交付去凭据记录 |
| C20 | 定时、自主行为与学习 | retained-not-live-qualified | [engine/src/main/bots](../engine/src/main/bots) | 原实现保留；后台学习/整理/Provider 成本未测 |
| C21 | 远程、联邦、团队与连接器集成 | retained-not-live-qualified | [engine/src/main/runtime](../engine/src/main/runtime) | 原设施保留；需要外部节点/服务/账号 |
| C22 | 独立构建、宿主和原生产物 | live-and-regression | [engine/src/main/orcad](../engine/src/main/orcad) | 原构建/类型检查、真实 PTY、迁移产物真实 Bot 与重启 |
