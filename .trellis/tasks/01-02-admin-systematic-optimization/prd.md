# 系统性优化管理端（架构、安全、速度与编码质量）

## 背景与目标

基于当前 `project-boilerplate`（Vue 3.5 + TypeScript 5.8 + Vite+ + Ant Design Vue 4 + Pinia 4 + UnoCSS）代码现状，从**架构、安全、速度、编码质量**四个维度制定系统性、可分批落地的优化方案，在不破坏现有登录、网关调用、权限守卫和采集控制台的前提下，提升系统的可维护性、安全性、加载速度与工程可靠性。

> 注：本任务处于 **Phase 1 规划阶段**，经评审确认后按阶段拆解实施或创建子任务推进。

## 已完成的前置基础

- 全部后端接口已统一通过 Gateway（`http://127.0.0.1:7002`）调用，支持 `VITE_GATEWAY_URL` 环境变量与同源相对路径。
- Auth 登录、四步重置密码、设备会话管理及退出全部设备已完成并归档。
- 通用后台列表体系（`CrudPage`、`SearchForm`（含折叠）、`DataTable`（含动态高度与 `#toolbar`/`#toolbarExtra`）、`DataPagination`（左总数右分页）、`FormModal`、`useTable`、`useTableHeight`、`usePermission`）已封装并接入采集模块与会话弹窗。
- 路由守卫已补齐 `redirect` 参数；独立 `.less` 文件 `:deep()` 问题已修复（0 条 LightningCSS 警告）；Vite 拆包与按需 visualizer 已落地（主包 1,100 kB → 166.8 kB，构建 3.46s → 1.44s）。

## 优化范围与需求

### 一、架构层面
1. **基于角色的动态路由与菜单过滤**：`useRouterStore.initRoutes()` 根据 `authStore.roles` 过滤路由和菜单，避免无权角色看到不可访问菜单项。
2. **认证状态与业务缓存解耦**：将 `localStorage` 中混合存储的 Token 与用户资料拆分，支持版本字段与失效自动清理。
3. **统一请求层与错误处理**：在 `src/services/axios/` 统一常见 HTTP 状态码与业务码映射（401 / 403 / 409 / 429 / 5xx）、离线提示，以及全局 `AbortSignal` 约定。
4. **统一列表 hooks**：将 `media/collection/useCollection.ts` 中的 `usePage` 逐步收敛至全局 `useTable`。
5. **全局错误边界**：补充 `app.config.errorHandler` 与关键布局错误降级 UI，避免未捕获异常白屏。

### 二、安全层面
1. **Open Redirect 防护**：校验 `route.query.redirect`，仅允许站内相对路径（`/` 开头且非 `//`），拒绝外部 URL 或 `javascript:` 协议。
2. **Token 存储与 XSS 风险降低**：评估将 `refreshToken` 迁移至 `HttpOnly; Secure; SameSite=Lax` Cookie（需与网关/`identity-service` 协同），并完善部署侧 CSP / 安全响应头建议。
3. **外链与 iframe 安全校验**：核查 `src/views/iframe/index.vue` 与外链跳转，限制协议白名单（仅 `https:` / `http:`）并统一附加 `rel="noopener noreferrer"`。
4. **前后端权限边界对齐**：使用 `usePermission` 统一控制按钮级操作显隐，明确后端 403 始终作为最终安全边界。
5. **依赖漏洞检查**：引入 `pnpm audit` 检查流程至发布前/CI 清单。

### 三、速度与性能层面
1. **登录背景图与静态资源优化**：当前 `src/assets/images/login/background.jpg` 约 `348 kB`，转换为 WebP/AVIF 并压缩，显著改善登录页 LCP。
2. **进一步精细化拆包**：关注 `antd-vendor`（约 `982 kB`，gzip `302 kB`），确保仅按需导入组件并评估拆出大体积组件库子包或预压缩（Brotli/Gzip）。
3. **请求去重与短缓存**：对低频元数据接口（如 `capabilities`、`sources`、字典配置）增加并发请求去重与可选短 TTL 缓存，减少重复请求。
4. **大数据列表与渲染性能**：在 `DataTable` 大数据量场景评估虚拟滚动或合理分页上限；关键筛选使用防抖。
5. **缓存策略文档化**：明确生产部署 `index.html` `no-cache` 与 `/assets/*` `immutable` 长缓存策略。

### 四、Vite+ 构建层面优化
1. **生产 Sourcemap 策略优化**：避免将完整 `.map` 直接暴露到生产 `dist/`，改为 `hidden` 或由 `VITE_SOURCEMAP=true` 按需开启，减小产物体积并保护源码。
2. **剥离生产调试代码**：生产构建自动剔除 `console.debug` / `debugger`（保留 `error`/`warn`），减少无效字节。
3. **产物目录与预压缩策略**：按 `js/`、`css/`、`assets/` 规范输出文件名并保留 hash，评估 `assetsInlineLimit` 与 Gzip/Brotli 预压缩（或交由 Nginx/CDN 统一压缩）。
4. **精细化拆包与体积预算**：针对 `antd-vendor`（982 kB）评估按高频/低频进一步拆分与按需导入检查；建立 chunk 体积基线并监控回归。
5. **Dev 冷启动与插件按需加载**：配置 `optimizeDeps.include` 预热高频依赖，确保 `vite-plugin-vue-devtools` 仅在 `serve` 模式启用，避免影响构建速度。
6. **Vite+ 质量门禁增强**：评估 `vp lint` 的 `typeAware` 选项与 `vue-tsc` 的职责分工，保持检查速度快且无重复开销。

### 五、编码质量与工程化
1. **补齐类型声明**：新增 `src/typings/vite-env.d.ts` 正确声明 `VITE_GATEWAY_URL`、`VITE_ANALYZE`、`APP_ENV`、`VITE_SOURCEMAP`、`VITE_SHOW_ENV_PICKER` 等环境变量类型，消除 `String(...)` 强转。
2. **引入单元测试**：配置 `vitest` + `@vue/test-utils`，覆盖核心纯逻辑与 hooks（`useTable`、`useTableHeight`、`usePermission`、`redirect` 校验、Axios 单飞刷新拦截器）。
3. **消除冗余类型断言**：逐步收敛组件与服务层中的 `as` / `any` 断言，保持严格类型推导。
4. **CI 自动化门禁**：增加 `.github/workflows/ci.yml`，在 PR / Push 时自动执行 `vp check`、`pnpm type-check`、单元测试、`pnpm build:test` 与依赖审计。
5. **规范文档同步**：将新增组件、hooks 与安全约定回写至 `.trellis/spec/frontend/`。
6. **无障碍（A11y）与键盘体验**：为纯图标按钮统一补 `aria-label`，检查弹窗与搜索表单 `Tab` 焦点顺序。

### 六、深度审查发现的缺陷修复与体验增强
1. **修复 `src/views/iframe/index.vue`**：将残留的 Naive UI 标签 `<n-spin>` 替换为 `<ASpin>`，补齐 URL 协议白名单、`sandbox`、`referrerpolicy`、`iframe` ref 类型及 `setTimeout` 清理。
2. **修复 `src/plugins/update/index.ts`**：将 `startUpdateTimeout()` 移入 `finally` 修复「无更新时轮询只执行一次」的 Bug；为 `getHtmlBuildTime()` 补充 `res.ok` 与 `try/catch`；无条件绑定 `visibilitychange`。
3. **修复 `index.html`**：`lang="en"` 改为 `lang="zh-CN"`，icon MIME 改为 `image/png`，补齐 `<meta name="viewport">`。
4. **收紧 `src/App.vue` 中 `<PickerEnv>` 展示范围**：仅在开发/测试环境或 `VITE_SHOW_ENV_PICKER=true` 时渲染，避免生产环境暴露内部环境切换器。
5. **修正 `build/plugins/index.ts` 插件条件**：`vueDevtools()` 改为仅在 `command === "serve"` 启用，CI 下关闭 `vite-plugin-progress`。
6. **体验与稳定性增强（路线图）**：多标签页登录态同步（`storage` 事件 / `BroadcastChannel`）、表单未保存离开提示 `useUnsavedGuard`、幂等 GET 可选退避重试。

## 验收标准

### 构建与质量门禁
- [ ] 每个批次变更均保持 `pnpm check`、`pnpm type-check`、`pnpm build:test` 退出码为 **0**，且 CSS 构建无 `lightningcss` 警告。
- [ ] `.github/workflows/ci.yml` 配置就绪，PR / Push 自动执行 `vp check`、`pnpm type-check`、`pnpm test:run`、`pnpm build:test` 与依赖审计。
- [ ] `src/typings/vite-env.d.ts` 已补齐，环境变量访问无多余 `as` / `String(...)` 强转。

### 安全验收
- [ ] `sanitizeRedirect` 对 `//evil.com`、`https://evil.com`、`/\evil.com`、`javascript:alert(1)` 等输入全部回退至 `/index`，仅允许站内相对路径。
- [ ] `iframe/index.vue` 无残留 `<n-spin>` 标签，拒绝非 `http:` / `https:` 协议地址，具备 `sandbox` 与 `referrerpolicy="no-referrer"` 属性。
- [ ] `src/App.vue` 中 `<PickerEnv>` 在生产环境默认隐藏，仅在开发/测试或 `VITE_SHOW_ENV_PICKER=true` 时显示（若保留快捷键需受同样环境开关约束或经明确确认）。
- [ ] 涉及后端协同的改造（如 `refreshToken` HttpOnly Cookie）输出清晰契约文档，不破坏现有网关与鉴权接口。
- [ ] `pnpm audit --prod` 无未说明的高危/严重漏洞。

### 架构与功能验收
- [ ] 无权角色登录后侧边栏不再展示受限菜单项，直接输入受限 URL 仍跳转 `/403`；切换账号/退出登录时动态路由与菜单状态正确重置。
- [ ] `localStorage` 中 Token 与用户资料拆分存储且老版本数据可无感迁移，登出后彻底清理会话数据。
- [ ] 全局 `app.config.errorHandler` 与 Axios 状态码映射（403 / 409 / 429 / 5xx / 断网）生效，异常场景给出清晰提示而不白屏。
- [ ] `media/collection` 分页表格统一收敛至 `DataTable` + `useTable`，不再保留重复的 `usePage` 实现。
- [ ] `plugins/update/index.ts` 在无新版本及网络请求失败时均能继续按周期复查，不产生未捕获 Promise 异常，后台标签页切回时可正常触发检查。
- [ ] `index.html` 具备 `lang="zh-CN"`、`type="image/png"` 图标与 `<meta name="viewport">`。
- [ ] 动态请求地址切换弹窗支持通过 `Ctrl + Shift + E`（macOS `Cmd + Shift + E`）开关，非法 URL 被拦截，合法自定义网关地址实时生效且刷新后保留，可一键恢复默认。

### 速度与 Vite+ 构建验收
- [ ] 生产构建默认不生成并暴露完整 `.map` 文件；仅在 `VITE_SOURCEMAP=true` 时输出 `hidden` sourcemap。
- [ ] 生产构建剔除 `debugger` 与 `console.debug`，产物按 `assets/js/`、`assets/[ext]/` 分类输出且保留 content hash。
- [ ] `vite-plugin-vue-devtools` 仅在 `command === "serve"` 启用，CI 环境关闭 `vite-plugin-progress`。
- [ ] 登录背景图 `background.jpg` 优化为 WebP/AVIF，体积降至 **< 100 kB**（较原 `348 kB` 降幅 > 70%）。
- [ ] 主包 `index` 保持 **≤ 200 kB**（gzip ≤ 70 kB），并使用 `VITE_ANALYZE=true vp build` 记录优化前后对比基线（构建耗时、首屏 JS/CSS gzip 总量、最大 chunk）。
- [ ] 生产部署文档明确 `index.html` `no-cache` 与 `/assets/*` `immutable` 缓存头及 CSP 建议。

### 测试与规范验收
- [ ] `vitest` 单测覆盖 `sanitizeRedirect`、`isSafeExternalUrl`、`useTable`、`usePermission`、Axios 错误映射与单飞刷新逻辑，且 `pnpm test:run` 全部通过。
- [ ] 新增通用组件、hooks 与安全约定已同步回写至 `.trellis/spec/frontend/`。
