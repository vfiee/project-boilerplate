# 系统性优化技术设计

## 1. 现状与瓶颈分析

| 维度 | 当前现状（基于源码实测） | 核心风险 / 瓶颈 |
| :--- | :--- | :--- |
| 架构 | `useRouterStore.initRoutes()` 挂载全部 `authRoutes`；`localStorage` 单个 key 存储 Token 与 Profile；无全局错误边界；采集页存在独立 `usePage` | 无权用户可见受限菜单；状态耦合易过期；异常可能白屏；列表逻辑双轨 |
| 安全 | `pwd-login.vue` 直接 `router.replace(route.query.redirect)`；Token 存于 `localStorage`；无统一 `vite-env.d.ts` | 潜在 Open Redirect；XSS 可读取 Token；缺乏部署安全头与审计基线 |
| 速度 | 主包已降至 `166.8 kB`（gzip `55.8 kB`），构建 `1.44s`；但 `antd-vendor` 为 `982 kB`（gzip `302 kB`），`background.jpg` 为 `348 kB` | 登录页背景图拖慢 LCP；元数据接口缺少短缓存与去重 |
| 编码 | 已有 `vp check` + `vue-tsc`；但无单测框架、无 CI 工作流、缺少 `vite-env.d.ts` | 核心拦截器与 hooks 重构缺乏自动化回归保障 |

## 2. 分层设计方案

### 2.1 架构设计
- **权限路由过滤**：在 `src/stores/modules/router/index.ts` 新增 `filterRoutesByRoles(routes, roles)`，在登录/退出/角色变更时支持重新初始化菜单与动态路由（注意退出时清理已注入路由或重置 `isInitRoute`）。
- **认证存储分层**：
  - `STORAGE_TOKEN_KEY`：仅存 `{ accessToken, refreshToken, expiresIn, tokenType, version }`（短期过渡方案；长期切换 `HttpOnly` Cookie）。
  - `STORAGE_USERINFO_KEY`：仅存用户资料与角色展示字段。
  - 提供一次性迁移读取逻辑，确保老用户升级后不会异常掉线。
- **全局错误处理**：
  - `main.ts` 注册 `app.config.errorHandler` 与 `window.addEventListener("unhandledrejection", ...)`，开发态打印堆栈，生产态记录简洁错误并给出非阻断提示。
  - Axios 响应拦截器提取 `mapHttpErrorMessage(status, payload)` 纯函数，统一处理 `403` / `409` / `429` / `502` / `503` / `504` / 断网。
- **列表 Hook 收敛**：保留 `useTable` 为唯一分页表格状态源，`useCollection.ts` 中的 `useRead` 负责非表格单对象轮询，`usePage` 废弃并替换。

### 2.2 安全设计
- **Safe Redirect 工具**（`src/utils/url/index.ts`）：
  ```ts
  export function sanitizeRedirect(raw: unknown, fallback = "/index"): string {
    if (typeof raw !== "string") return fallback
    const value = raw.trim()
    if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
      return fallback
    }
    return value
  }
  ```
- **Safe External URL 工具**：仅允许 `https:` 与 `http:` 协议；iframe 与外链统一校验。
- **HttpOnly Cookie 迁移方案（需后端协同）**：
  - 短期：前端完成 Token 隔离、Open Redirect 修复、CSP 部署指引与依赖审计。
  - 中期：与 `nestjs-boilerplate` 的 `gateway` + `identity-service` 协同，将 `refreshToken` 改为 `Set-Cookie: rt=...; HttpOnly; Secure; SameSite=Lax; Path=/api/identity/auth/refresh`，前端仅在内存中持有短期 `accessToken`。

### 2.3 性能优化设计
- **登录背景图**：使用工具压缩转换为 WebP（质量 78–82，目标 ≤ 100 kB），保留清晰度并降低首屏流量 70%+。
- **Vite 拆包与压缩**：评估 `vite-plugin-compression` 或交给 Nginx/CDN 开启 Brotli/Gzip；`antd-vendor` 已稳定分离，利于浏览器强缓存复用。
- **轻量 GET 去重/TTL 缓存**：在 `src/services/axios/` 或独立 helper 中实现可选 `cacheTtl`（仅对显式 opt-in 的 GET 接口生效，登出时清空）。
- **部署缓存头建议**（写入 README / docs）：
  - `/index.html`：`Cache-Control: no-cache`
  - `/assets/*`：`Cache-Control: public, max-age=31536000, immutable`

### 2.4 Vite+ 构建优化设计（基于 Vite+ 1.12 / Rolldown）
- **Sourcemap 安全与速度**：
  - 当前 `vite.config.ts` 中 `sourcemap: isProd` 会在生产目录生成并暴露完整 `.map`（仅 `antd-vendor` 的 map 就达 `4.5 MB`）。
  - 改为 `sourcemap: viteEnv.VITE_SOURCEMAP === "true" ? "hidden" : false`，仅在需要上传监控平台时生成。
- **调试代码剔除与压缩**：
  - 利用 Rolldown/Vite 8 构建期配置剔除 `debugger` 与 `console.debug`（保留 `console.warn` / `console.error` 便于排障）。
- **产物结构与缓存友好**：
  - `assetsInlineLimit: 4096`（小图标内联，避免零散请求）。
  - `chunkFileNames: "assets/js/[name]-[hash].js"`、`entryFileNames: "assets/js/[name]-[hash].js"`、`assetFileNames: "assets/[ext]/[name]-[hash].[ext]"`，便于 CDN/Nginx 按类型配置缓存策略。
- **精细化拆包与预构建**：
  - 复查 `antd-vendor`（`982 kB`）的引用构成，确认未误引入未使用的重组件或全量语言包。
  - 在 `optimizeDeps.include` 预热 `vue`、`vue-router`、`pinia`、`axios`、`dayjs`、`@iconify/vue`、`es-toolkit/compat`，加速 dev 冷启动。
  - 确保 `vite-plugin-vue-devtools` 仅在 `command === "serve"` 时挂载。
- **预压缩与体积基线**：
  - 在 `VITE_ANALYZE=true vp build` 下记录优化前后对比基线（构建耗时、首屏 JS/CSS gzip 总量、最大 chunk、总产物大小）。
  - CI/Nginx 优先开启 Brotli/Gzip 动态压缩；若使用纯静态托管再引入预压缩插件生成 `.br` / `.gz`。
- **Vite+ Lint 协同**：
  - 保持 `vp check` 负责格式与快速 lint，`vue-tsc -b --noEmit` 负责模板与 TS 严格类型检查；仅在基准测试开销可接受时评估开启 `lint.options.typeAware`。

### 2.5 编码与质量门禁设计
- **环境变量类型**：创建 `src/typings/vite-env.d.ts` 声明 `ImportMetaEnv`。
- **测试体系**：引入 `vitest` + `@vue/test-utils` + `happy-dom`，优先编写高价值单测：
  1. `sanitizeRedirect` / `isSafeExternalUrl`
  2. `useTable`（加载、搜索重置页码、重置条件、取消竞态、错误态）
  3. `usePermission`（无角色、单角色、多角色、管理员）
  4. Axios 错误映射与单飞刷新逻辑
- **CI 流水线**（`.github/workflows/ci.yml`）：`pnpm install --frozen-lockfile` → `pnpm check` → `pnpm type-check` → `pnpm test` → `pnpm build:test`。

### 2.6 深度审查发现的缺陷与增强设计
- **`iframe/index.vue`**：替换为 Ant Design Vue `<ASpin>`；使用 `isSafeExternalUrl` 校验 `src`；添加 `sandbox` 与 `referrerpolicy="no-referrer"`；`onBeforeUnmount` 清理刷新定时器。
- **`plugins/update/index.ts`**：`checkForUpdates` 使用 `try/catch/finally`，确保无论是否有更新或请求是否失败都正确安排下一次轮询；`getHtmlBuildTime` 检查 `res.ok`；`visibilitychange` 直接注册无需启动时可见。
- **`index.html`**：`lang="zh-CN"`、`type="image/png"`、补齐 `viewport` meta。
- **`App.vue`**：`<PickerEnv>` 通过 `DEV || isTest || import.meta.env.VITE_SHOW_ENV_PICKER === "true"` 控制显示。
- **`build/plugins/index.ts`**：接收 `command: "build" | "serve"`，`vueDevtools()` 仅在 `command === "serve"` 挂载；`!process.env.CI` 时启用 `vite-plugin-progress`。
- **多标签页同步**：监听 `window` 的 `storage` 事件（针对 Token/UserInfo key），同步登出或更新会话状态，避免多 tab 并发使用失效 refresh token。
- **表单未保存提示**：设计轻量 `useUnsavedGuard(isDirty)`，结合 `onBeforeRouteLeave` 与 `beforeunload`。
- **幂等 GET 退避重试**：仅在请求配置显式开启 `retryCount` 且为网络错误/`502`/`503` 时执行指数退避重试。

## 3. 兼容性与回滚策略

- 每一阶段独立小步提交，保持向后兼容。
- 涉及 `localStorage` 结构拆分时保留旧 key 兼容读取与清理，可无缝升级或回退。
- 涉及 `HttpOnly Cookie` 属跨仓库变更，单独开任务并按特性开关灰度推进，不在本任务中强行修改后端契约。
