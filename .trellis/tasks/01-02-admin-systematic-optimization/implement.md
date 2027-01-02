# 系统性优化实施清单

> 按收益/风险比分为 4 个独立批次，每批次完成后执行 `pnpm check`、`pnpm type-check`、`pnpm build:test`（引入测试后增加 `pnpm test`）并独立提交。

## 批次 1：安全、缺陷修复与类型基线（P0，低风险高收益）
- [ ] 新增 `src/typings/vite-env.d.ts`，声明 `VITE_GATEWAY_URL`、`VITE_ANALYZE`、`VITE_SOURCEMAP`、`VITE_SHOW_ENV_PICKER`、`APP_ENV` 类型，清理 `env/index.ts` 与 `axios/index.ts` 中的冗余类型转换。
- [ ] 新增 `src/utils/url/index.ts`（`sanitizeRedirect`、`isSafeExternalUrl`），并在 `pwd-login.vue` 与 `iframe/index.vue` 中接入。
- [ ] 修复 `src/views/iframe/index.vue`：替换 `<n-spin>` 为 `<ASpin>`，补齐 URL 白名单、`sandbox`、`referrerpolicy`、类型与定时器清理。
- [ ] 修复 `src/plugins/update/index.ts`：修复定时轮询失效 Bug、`res.ok` / `try/catch` 异常处理与 `visibilitychange` 绑定条件。
- [ ] 修复 `index.html`（`lang="zh-CN"`、`type="image/png"`、补齐 `viewport` meta）。
- [ ] 收紧 `src/App.vue` 中 `<PickerEnv>` 展示条件，避免正式环境暴露内部环境切换器。
- [ ] 在 `src/main.ts` 注册 `app.config.errorHandler` 与未捕获 Promise 处理。
- [ ] 在 `src/services/axios/index.ts` 抽离 HTTP 错误映射纯函数，统一 403/409/429/5xx 与网络异常提示。

## 批次 2：性能、Vite+ 构建与体验（P1，低风险高收益）
- [ ] 修正 `build/plugins/index.ts`：`vueDevtools()` 改为仅在 `command === "serve"` 启用，CI 下关闭 `vite-plugin-progress`。
- [ ] 优化 `vite.config.ts` 生产 `sourcemap` 策略（默认关闭或 `hidden`，通过 `VITE_SOURCEMAP=true` 按需开启），避免暴露 `4.5 MB+` 源码映射。
- [ ] 配置生产构建剔除 `debugger` / `console.debug`，规范 `chunkFileNames` / `entryFileNames` / `assetFileNames` 与 `assetsInlineLimit`。
- [ ] 配置 `optimizeDeps.include` 预热常用依赖，确保 `vite-plugin-vue-devtools` 仅在 `serve` 模式启用。
- [ ] 复查 `antd-vendor`（982 kB）构成并记录 `VITE_ANALYZE=true vp build` 前后体积与耗时基线；评估按需开启静态预压缩（`.gz`/`.br`）。
- [ ] 将 `src/assets/images/login/background.jpg`（348 kB）压缩转换为 WebP/AVIF（目标 < 100 kB），更新 `src/views/login/index.vue` 引用。
- [ ] 核查并收敛 `useCollection.ts` 中的 `usePage`，统一采集页列表至 `useTable`。
- [ ] 在 `src/services/axios/` 增加可选的 GET 请求并发去重 / 短 TTL 缓存（供 `capabilities`、`sources` 等低频接口 opt-in），登出时自动清理。
- [ ] 补充生产部署缓存头（`index.html` no-cache、`/assets/*` immutable）与 CSP 安全头建议文档。

## 批次 3：测试与 CI 门禁（P1，中低风险）
- [ ] 安装 `vitest`、`@vue/test-utils`、`happy-dom`，在 `package.json` 增加 `test` 与 `test:run` 脚本。
- [ ] 编写核心单元测试：`sanitizeRedirect`、`useTable`、`usePermission`、Axios 错误映射与单飞刷新。
- [ ] 新增 `.github/workflows/ci.yml` 执行 `vp check`、`pnpm type-check`、`pnpm test:run`、`pnpm build:test`。

## 批次 4：架构演进（P2，需谨慎回归 / 跨仓库协同）
- [ ] 在 `useRouterStore` 实现基于 `authStore.roles` 的菜单与路由过滤，并处理登录/退出时的动态路由重置。
- [ ] 拆分 `localStorage` 中 Token 与 Profile 存储（带兼容迁移逻辑）。
- [ ] 实现多标签页登录态同步（`storage` 事件 / `BroadcastChannel`）。
- [ ] 封装 `useUnsavedGuard(isDirty)` 并在编辑表单场景接入，为纯图标按钮补齐 `aria-label`。
- [ ] 评估在 `axios` 增加按需开启的幂等 GET 指数退避重试。
- [ ] 与 `nestjs-boilerplate` 协同制定 `refreshToken` HttpOnly Cookie 迁移方案（独立子任务）。
- [ ] 将新组件与安全规范回写至 `.trellis/spec/frontend/`。

## 验证命令

```bash
pnpm check
pnpm type-check
pnpm test:run   # 批次 3 后启用
pnpm build:test
pnpm audit --prod
```

## 回滚方案

- 每个批次独立 Git 提交，若某批次引发回归可直接 `git revert <commit>`。
- 存储 key 拆分保留旧 key 兜底读取，保证无感回退。
