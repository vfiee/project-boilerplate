# 重构个人中心页面（hooks 化与组件拆分）

## 覆盖文件
- [ ] `src/views/user/profile/index.vue`（228 行）

## 拆分方案
- [ ] 抽离 `src/views/user/profile/useProfile.ts`：封装 `loadProfile`、`saveProfile`、`updateAvatar` 与表单状态/校验规则
- [ ] 拆分为 3 个简洁子组件：
  - `components/profile-avatar.vue`（头像预览 + `useUpload` 更换头像）
  - `components/profile-descriptions.vue`（用户只读档案信息展示）
  - `components/profile-form.vue`（`avatarUrl`/`name`/`gender`/`country` 编辑表单）
- [ ] `index.vue` 精简为纯编排容器（<50 行）

## 验收标准
- [ ] 资料拉取、编辑保存、头像上传（复用 `useUpload`）全部正常。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 通过。
