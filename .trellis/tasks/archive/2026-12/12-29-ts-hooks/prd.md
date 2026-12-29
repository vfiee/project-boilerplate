# 迁移 src/hooks 组合式函数层

## 前置依赖
- 依赖 `12-29-ts-infra-and-tsx`

## 文件清单（6 个 `.js` → `.ts`）
- [ ] `src/hooks/modules/boolean.js` → `src/hooks/modules/boolean.ts`（返回 `{ bool: Ref<boolean>, setBool, setTrue, setFalse, toggle }`）
- [ ] `src/hooks/modules/loading.js` → `src/hooks/modules/loading.ts`（复用 `useBoolean` 类型）
- [ ] `src/hooks/modules/countDown.js` → `src/hooks/modules/countDown.ts`（定时器 `ReturnType<typeof setInterval> | null`）
- [ ] `src/hooks/modules/captcha.js` → `src/hooks/modules/captcha.ts`（参数与异步返回类型）
- [ ] `src/hooks/modules/form.js` → `src/hooks/modules/form.ts`（结合 `ant-design-vue` `FormInstance` / `Rule`）
- [ ] `src/hooks/index.js` → `src/hooks/index.ts`

## 验收标准
- [ ] `src/hooks/` 下无 `.js` 文件。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
