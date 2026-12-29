# 迁移 src/config 配置层

## 前置依赖
- 依赖 `12-29-ts-infra-and-tsx`

## 文件清单（6 个 `.js` → `.ts`）
- [ ] `src/config/constant/reg.js` → `src/config/constant/reg.ts`（正则常量标注 `RegExp`）
- [ ] `src/config/constant/index.js` → `src/config/constant/index.ts`
- [ ] `src/config/env/index.js` → `src/config/env/index.ts`（定义 `EnvModuleConfig`、`EnvItemConfig`、`getProxyConfig()` 返回类型）
- [ ] `src/config/theme/vars.js` → `src/config/theme/vars.ts`（`as const` 或显式 `ThemeVars`）
- [ ] `src/config/theme/index.js` → `src/config/theme/index.ts`（导出 `AppThemeSettings` 类型）
- [ ] `src/config/index.js` → `src/config/index.ts`

## 验收标准
- [ ] `src/config/` 下无 `.js` 文件。
- [ ] 导出配置与类型通过 `pnpm type-check` 与 `pnpm build`。
