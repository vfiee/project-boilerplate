# 执行计划（父任务总览）

父任务不直接执行编码，按依赖波次逐个推进 18 个小粒度子任务（每个子任务 2–10 个文件，独立评审 → `task.py start` → 实施 → 校验 → 提交 → 归档）：

- **波次 1（基础设施）**：`12-29-ts-infra-and-tsx`
- **波次 2（基础模块，可并行）**：`12-29-ts-config`、`12-29-ts-utils`、`12-29-ts-hooks`、`12-29-ts-plugins`、`12-29-ts-components-tab-env`
- **波次 3（请求/状态/路由）**：`12-29-ts-services`、`12-29-ts-stores` → `12-29-ts-router`
- **波次 4（组件与页面，可并行）**：`12-29-ts-components-common`、`12-29-ts-layouts-core`、`12-29-ts-layouts-header-sider`、`12-29-ts-layouts-menu`、`12-29-ts-layouts-tab`、`12-29-ts-layouts-theme-drawer`、`12-29-ts-views-pages`、`12-29-ts-views-login`
- **波次 5（收口验收）**：`12-29-ts-final-verify`

## 最终集成验证命令
```bash
pnpm type-check
pnpm build
pnpm build:test
```
