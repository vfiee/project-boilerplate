# Type Safety

> Type safety patterns in this project.

---

## Overview

<!--
Document your project's type safety conventions here.

Questions to answer:
- What type system do you use?
- How are types organized?
- What validation library do you use?
- How do you handle type inference?
-->

(To be filled by the team)

---

## Type Organization

<!-- Where types are defined, shared types vs local types -->

(To be filled by the team)

---

## Validation

<!-- Runtime validation patterns (Zod, Yup, io-ts, etc.) -->

(To be filled by the team)

---

## Common Patterns

<!-- Type utilities, generics, type guards -->

(To be filled by the team)

---

## Forbidden Patterns

<!-- any, type assertions, etc. -->

(To be filled by the team)


## Project TypeScript & TSX Conventions

- **Strict mode**: `tsconfig.app.json` and `tsconfig.node.json` run with `"strict": true` and `"allowJs": false`.
- **TSX support**: `@vitejs/plugin-vue-jsx` is registered in `build/plugins/index.ts`; `tsconfig.app.json` enables `"jsx": "preserve"` and `"jsxImportSource": "vue"`. Both `.tsx` modules and `<script setup lang="tsx">` SFCs are supported.
- **Type declarations**:
  - `src/typings/env.d.ts` — Vite client types & `ImportMetaEnv` (`APP_ENV`, `VITE_BASE_URL`).
  - `src/typings/global.d.ts` — `BUILD_TIME: number` and `window.$message` / `$notification` / `$modal` / `NProgress`.
  - `src/typings/router.d.ts` — `vue-router` `RouteMeta` augmentation.
  - `src/typings/axios.d.ts` — `axios` `AxiosRequestConfig` augmentation (`module`, `toast`).
- **Verification**: Always run `pnpm type-check` (`vue-tsc -b --noEmit`) and `pnpm build` before committing.
