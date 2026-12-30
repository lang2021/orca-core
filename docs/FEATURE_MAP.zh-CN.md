# 能力地图
中文审核版 · V0.1.0 · 对应英文正式版
状态只描述本仓库，不代表 ORCA 能力；数据源为 `research/capabilities.json`。
| 编号 | 能力 | 状态 | 入口 | 验证 |
|---|---|---|---|---|
| C01 | 按键操作串行 | verified-leaf | `src/concurrency/keyed-serialized-operations.ts` | 同 key 顺序、跨 key 前进、错误隔离及稳定尾 drain |
| C02 | 优先级信号量 | verified-leaf | `src/concurrency/priority-semaphore.ts` | 动态优先级、重复释放幂等及取消移除 |
| C03 | 原生运行时绑定 | planned | `none` | 获取／恢复、提交、观察、取消、丢失／未知和协议样例 |
| C04 | 任务及尝试权威 | planned | `none` | 事务认领、重复结果、旧报告及重启样例 |
| C05 | 持久邮件及回执 | planned | `none` | 持久意图、关联回执、ACK 丢失及提交后重投 |
| C06 | 版本化上下文投递 | planned | `none` | 版本／持有／记录区分，压缩和恢复对账 |
| C07 | Bot 身份及范围 | planned | `none` | 身份／Home／会话分离、权限和创建补偿 |
| C08 | 记忆、技能及团队服务 | deferred | `none` | 核心流程后再采用，保留写入权威、预算及审核 |

已验证叶子仅为进程内工具，不证明分布式准入、崩溃持久化或原生运行时验收。相关样例通过 `npm run check` 执行。
