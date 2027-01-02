# Auth 认证模块规划（基于 `identity-service` 接口文档）

## 1. 接口文档来源
- Swagger UI：`http://127.0.0.1:7003/docs`
- OpenAPI JSON：`http://127.0.0.1:7003/docs-json`
- 服务名 / 版本：`identity-service` v`1.0`
- 鉴权方式：`accessToken`（Bearer）、`refreshToken`（Bearer）、`xApiKey`（`x-api-key`）、`google` / `apple`；可选请求头 `x-custom-lang`（默认 `en`）

## 2. 接口覆盖清单（共 14 个接口）

| 方法 | 路径 | 摘要 | 鉴权 | 归属子任务 |
|---|---|---|---|---|
| `POST` | `/admin/auth/login/credential` | 使用邮箱和密码登录 | 公开 | `auth-login-and-social` |
| `POST` | `/admin/auth/login/social/apple` | 社交 Apple 登录 | `apple` + `xApiKey` | `auth-login-and-social` |
| `POST` | `/admin/auth/login/social/google` | 社交 Google 登录 | `google` + `xApiKey` | `auth-login-and-social` |
| `POST` | `/admin/auth/sign-up` | 注册 | 公开 | `auth-register` |
| `POST` | `/admin/auth/refresh` | 刷新令牌 | `refreshToken` + `xApiKey` | `auth-store-and-token-refresh` |
| `POST` | `/admin/auth/logout` | 退出登录（撤销当前会话） | `accessToken` | `auth-store-and-token-refresh` |
| `POST` | `/admin/auth/logout-all` | 退出所有设备 | `accessToken` | `auth-store-and-token-refresh` |
| `POST` | `/public/reset-password/request` | 请求重置密码 OTP | `xApiKey` | `auth-reset-password` |
| `POST` | `/public/reset-password/get/{token}` | 获取重置密码信息 | `xApiKey` | `auth-reset-password` |
| `POST` | `/public/reset-password/verify/{token}` | 验证重置密码 OTP | `xApiKey` | `auth-reset-password` |
| `POST` | `/public/reset-password/reset/{token}` | 重置密码 | `xApiKey` | `auth-reset-password` |
| `GET` | `/shared/session/current` | 获取当前设备会话详情 | `accessToken` + `xApiKey` | `auth-session-and-verify` |
| `GET` | `/shared/session/list` | 获取用户所有会话 | `accessToken` + `xApiKey` | `auth-session-and-verify` |
| `DELETE` | `/shared/session/revoke/{session}` | 撤销指定会话 | `accessToken` + `xApiKey` | `auth-session-and-verify` |

## 3. 子任务依赖关系

```text
12-29-auth-api-and-types
   └──▶ 12-29-auth-store-and-token-refresh
            ├──▶ 12-29-auth-login-and-social
            ├──▶ 12-29-auth-register
            ├──▶ 12-29-auth-reset-password
            └──▶ 12-29-auth-session-and-verify
```

## 4. 整体验收标准
- [ ] 以上 14 个接口均完成 TS DTO 与 API 封装，无 `any`。
- [ ] 双 Token 登录/无感刷新/失败登出链路闭环。
- [ ] 登录（`pwd-login.vue`）、注册（`register.vue`）、重置密码（`reset-pwd.vue`）均完成与 `identity-service` 的对接。
- [ ] 支持查看当前设备会话、列出所有设备会话、撤销单设备会话及退出当前/全部设备。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过（退出码 0）。
