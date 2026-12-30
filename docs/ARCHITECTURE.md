# Architecture and extraction principles
Official English version · V0.1.0

## 1. Evidence and choices

F: existing fixed-baseline investigations establish separate native Agent loops, Bot/session/task/dispatch identities, typed status/question/handoff, local worker report settlement and explicit delivery uncertainty. The latest review corrections in the research package override earlier shorthand. I: preserve these semantics in a smaller reusable boundary. U: the high-level native adapters and stores are not accepted standalone libraries.

## 2. Ownership

| Owner | Intended responsibility | Current implementation |
|---|---|---|
| Bot registry | Persistent identity, persona/home and policy references | Planned |
| Runtime binding | Host session to native provider identity and capabilities | Planned |
| Task/attempt store | One current authorized attempt, result and cancellation intent | Planned |
| Mail store | Durable delivery, correlation, receipts and publication redrive | Planned |
| Context compiler | Versioned sources and provider acceptance evidence | Planned |
| Native Codex/Pi | Native model/tool loop and native history | External; no adapter imported |
| Concurrency leaf | In-process keyed ordering and permit admission | Two imported files, fixtures |

## 3. Boundaries to preserve

Separate Task from Attempt and native turn from work acceptance. Treat unknown as a real outcome; never convert timeout into permission to resend. Validate current attempt authority before a late result changes work. Commit local report/receipt facts before notification, with an explicit scope rather than claiming atomicity for external tools. Keep status/question/handoff responsibility distinct; preserve configured human decision gates. Context receipt proves delivery evidence, not understanding. A folder is not an OS sandbox.

## 4. Extraction hypothesis

First try to isolate ORCA's native execution layer behind narrow lifecycle/store/context ports. Do not assume independent implementation is cheaper than retaining ORCA as a base. If independence requires recreating too much proven runtime behavior and the target remains close to ORCA, reconsider the base option. Product UI, social/mobile/connectors, broad federation and autonomous learning are outside bootstrap. Their absence does not justify removing permission or recovery semantics.
