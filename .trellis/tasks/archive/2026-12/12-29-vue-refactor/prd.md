# 全量 Vue 文件优化（hooks 化、组件化、解耦与可读性）

## 1. 目标与原则
对项目内全部 **51 个 `.vue` 文件**（按行数降序扫描）进行系统性重构：
1. **Hooks 化**：将非渲染的状态管理、计算逻辑、DOM/第三方实例生命周期抽离为纯 composable（`useXxx`）。
2. **组件化**：拆分职责过重或模板过长（>120 行）的组件为清晰的小组件。
3. **解耦**：视图层只负责渲染与事件转发，消除重复常量/映射/处理器。
4. **简单清晰**：代码直白易读，避免过度抽象；利用 `unplugin-auto-import` 保持简洁（不引入难以追踪的隐式耦合）。
5. **零行为回归**：不改变现有 UI、交互、路由、主题与接口契约。

## 2. 子任务拆分（覆盖全部 51 个 `.vue` 文件）

| 序号 | 子任务目录 | 覆盖 `.vue` 数 | 重点文件（行数） |
|---:|---|---:|---|
| 1 | `12-29-vue-refactor-layout-core` | 8 | `admin/index.vue` (251)、`base/index.vue` (88)、`global-breadcrumb` (58)、`global-content` (54)、`global-sider` (38)、`global-logo` (28)、`global-footer` (13)、`blank/index.vue` (11) |
| 2 | `12-29-vue-refactor-user-profile` | 1 → 4 | `views/user/profile/index.vue` (228) |
| 3 | `12-29-vue-refactor-theme-drawer` | 8 | `page-fun.vue` (180)、`dark-mode.vue` (97)、`layout-mode-card.vue` (87)、`layout-mode.vue` (84)、`theme-color.vue` (49)、`theme-drawer/index.vue` (42)、`config-operation.vue` (39)、`setting-item.vue` (23) |
| 4 | `12-29-vue-refactor-components` | 12 | `pageTab/index.vue` (161)、`colorPicker/index.vue` (114)、`buttonIcon` (56)、`pickerEnv` (55)、`betterScroll` (46)、`exception` (40)、`chrome-tab-bg` (37)、`chrome-tab` (32)、`appProvider` (32)、`button-tab` (27)、`fullScreenIcon` (26)、`darkModeContainer` (17) |
| 5 | `12-29-vue-refactor-tab-header-menu` | 10 | `global-tab/index.vue` (154)、`context-menu.vue` (119)、`global-header/index.vue` (70)、`user-avatar.vue` (65)、`vertical-menu.vue` (62)、`global-menu/index.vue` (51)、`menu-toggler.vue` (49)、`horizontal-menu.vue` (40)、`reloadButton.vue` (24)、`theme-button.vue` (21) |
| 6 | `12-29-vue-refactor-views-and-verify` | 12 | `register.vue` (103)、`reset-pwd.vue` (95)、`pwd-login.vue` (95)、`code-login.vue` (80)、`login/index.vue` (74)、`iframe/index.vue` (58)、`themeSchemaSwitch.vue` (55)、`App.vue` (42)、`home/index.vue` (20)、`exception/{403,404,500}.vue` (7×3) |

> 核对总数：`8 + 1 + 8 + 12 + 10 + 12 = 51` 个 `.vue` 文件，**100% 覆盖**。

## 3. 整体验收标准
- [ ] 所有 >120 行的复杂 SFC 均已完成合理拆分或 hooks 化，逻辑清晰易读。
- [ ] 第三方实例（如 `Pickr`、`BetterScroll`）具备完整的 `onBeforeUnmount` 资源清理。
- [ ] `vp check`、`pnpm type-check`、`pnpm build`、`pnpm build:test` 均通过（退出码 0）。
- [ ] 开发服务与已对接的登录/注册/个人信息/刷新/退出链路无回归。
