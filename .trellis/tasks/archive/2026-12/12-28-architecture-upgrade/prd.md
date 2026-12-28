# 架构升级：统一包名、真实代理与Redis分布式原语

## Goal

统一 @boilerplate/* 内部包引用，为 Gateway 接入基于 node:http 的真实流式反向代理，在 packages/common 补充 RedisDistributedLock 与 RedisIdempotencyStore，并完成端到端代理冒烟验证

## Requirements

- TBD

## Acceptance Criteria

- [ ] TBD

## Notes

- Keep `prd.md` focused on requirements, constraints, and acceptance criteria.
- Lightweight tasks can remain PRD-only.
- For complex tasks, add `design.md` for technical design and `implement.md` for execution planning before `task.py start`.
