# 执行计划

建议按收益从高到低依次推进并逐个验收提交：

1. `12-29-vue-refactor-layout-core`
2. `12-29-vue-refactor-user-profile`
3. `12-29-vue-refactor-theme-drawer`
4. `12-29-vue-refactor-components`
5. `12-29-vue-refactor-tab-header-menu`
6. `12-29-vue-refactor-views-and-verify`

每个子任务完成均执行：
```bash
vp check
pnpm type-check
pnpm build
```
