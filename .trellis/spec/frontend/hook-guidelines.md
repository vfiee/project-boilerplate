# Hook Guidelines

> Actual Vue composable conventions in this project.

---

## Overview

Reusable stateful logic lives under `src/hooks/modules/` and is re-exported from `src/hooks/index.ts`.

## Existing Hooks

- `src/hooks/modules/boolean.ts` — `useBoolean(initialValue = false)` built on `@vueuse/core`'s `useToggle`.
- `src/hooks/modules/loading.ts` — `useLoading()` returning `{ loading, startLoading, endLoading, toggleLoading }`.
- `src/hooks/modules/countDown.ts` — `useCountDown(seconds)` using `useRafFn` with `onScopeDispose` cleanup.
- `src/hooks/modules/captcha.ts` — `useCaptcha()` composing `useLoading` + `useCountDown` + `REG_PHONE` validation and `window.$message`.
- `src/hooks/modules/form.ts` — `useFormRules()` and `useAntdForm()` typed with `ant-design-vue` `FormInstance` and `Rule`.

## Naming & Pattern Conventions

- Prefix every composable with `use` (`useBoolean`, `useAntdForm`, etc.).
- Return plain objects containing refs/computed values and action functions so callers can destructure cleanly.
- Use `MaybeRefOrGetter<T>` + `toValue()` for reactive inputs (see `createConfirmPwdRule` in `src/hooks/modules/form.ts`).
- `vue`, `vue-router`, `pinia`, and `@vueuse/core` APIs are auto-imported via `unplugin-auto-import` (`src/typings/auto-imports.d.ts`).

## Data Fetching

- HTTP requests go through the configured Axios instance in `src/services/axios/index.ts` (supports custom `module` and `toast` config fields via `src/typings/axios.d.ts`).
- Error toasts use `window.$message?.error?.(msg)` mounted by `src/components/appProvider/index.vue`.

- `src/hooks/modules/upload.ts` — `useUpload(options)` wraps the shared `7006` `infrastructure-service` presigned upload flow (`presign` → XHR PUT with progress → `complete` → fallback `getFileUrl`) with MIME/size validation. **All file/image upload features must go through `useUpload` instead of calling storage APIs directly.**
