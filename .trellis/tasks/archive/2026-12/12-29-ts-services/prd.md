# 迁移 src/services 请求层

## 前置依赖
- 依赖 `12-29-ts-infra-and-tsx`、`12-29-ts-config`、`12-29-ts-components-tab-env`

## 文件清单（2 个 `.js` → `.ts`）
- [ ] `src/services/axios/index.js` → `src/services/axios/index.ts`
- [ ] `src/services/index.js` → `src/services/index.ts`

## 关键类型与隐患核实
- [ ] 扩展 `declare module 'axios'`：`AxiosRequestConfig` 新增 `module?: string`、`toast?: boolean`
- [ ] 核实并修复 `onRejected` 中未导入的 `closeToast()` / `showFailToast()`
- [ ] 核实并修复响应拦截器中未定义的 `return data`
- [ ] 对齐 `envStore.currentEnv` 类型（与 `src/components/pickerEnv/store.ts` 一致）

## 验收标准
- [ ] `src/services/` 下无 `.js` 文件。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
