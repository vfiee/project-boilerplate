# 安全升级补丁与次版本依赖

## 待升级清单（来源：`pnpm outdated`）

### 运行时依赖（dependencies）
- [ ] `vue`: `3.5.13` → `3.5.48`
- [ ] `dayjs`: `1.11.13` → `1.11.23`
- [ ] `defu`: `6.1.4` → `6.1.7`
- [ ] `colord`: `2.9.3` → `2.14.1`
- [ ] `lodash-es`: `4.17.21` → `4.18.1`
- [ ] `axios`: `1.7.9` → `1.23.0`
- [ ] `@simonwep/pickr`: `1.9.1` → `1.10.3`

### 开发依赖（devDependencies）
- [ ] `less`: `4.2.1` → `4.9.1`
- [ ] `vite-plugin-progress`: `0.0.7` → `0.1.0`
- [ ] `vue-tsc`: `3.2.9` → `3.4.5`

## 验收标准
- [ ] 上述补丁/次版本依赖升级完成并更新 `pnpm-lock.yaml`。
- [ ] `pnpm peers check` 零告警。
- [ ] `vp check`、`pnpm type-check`、`pnpm build`、`pnpm build:test` 均通过。
