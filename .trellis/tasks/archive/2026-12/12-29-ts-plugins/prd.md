# 迁移 src/plugins 插件层

## 前置依赖
- 依赖 `12-29-ts-infra-and-tsx`

## 文件清单（5 个 `.js` → `.ts`）
- [ ] `src/plugins/dayjs/index.js` → `src/plugins/dayjs/index.ts`
- [ ] `src/plugins/loading/index.js` → `src/plugins/loading/index.ts`
- [ ] `src/plugins/nprogress/index.js` → `src/plugins/nprogress/index.ts`
- [ ] `src/plugins/update/index.js` → `src/plugins/update/index.ts`（注意：`setupAppUpdate()` 为 0 参数；`getHtmlBuildTime()` 返回 `string` 需与 `BUILD_TIME: number` 类型对齐，见 `vite.config.ts`）
- [ ] `src/plugins/index.js` → `src/plugins/index.ts`

## 验收标准
- [ ] `src/plugins/` 下无 `.js` 文件。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
