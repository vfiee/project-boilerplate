# Auth 模块技术设计

## 1. 关键响应与错误码契约
`identity-service` 返回统一包络：
- `{ statusCode: number; message: string; _metadata?: Record<string, unknown>; data?: T }`
- 成功：`200` / `201`（注册返回 `201`）
- 常见业务错误码：
  - `5000` (`401`): `auth.error.accessTokenUnauthorized` → 触发 `POST /admin/auth/refresh`
  - `5003` (`401`): `auth.error.socialGoogleInvalid`
  - `5005` (`401`): `auth.error.socialAppleInvalid`
  - `auth.error.refreshTokenUnauthorized` (`401`) → 清理登录态并跳转 `/login`
  - `5030` (`422`): `request.validation` → 展示字段校验错误信息
  - `5031` (`408`): `http.serverError.requestTimeout`
  - `5040` (`500`): `http.serverError.internalServerError`
  - `apiKey.error.xApiKey.required` (`401`) → 检查 `x-api-key` 请求头配置

## 2. 核心 DTO（来自 OpenAPI）
- `AuthLoginRequestDto`: `{ email: string; password: string }`
- `AuthLoginResponseDto` / `AuthRefreshResponseDto`:
  `{ tokenType: string; roleType: "SUPER_ADMIN" | "ADMIN" | "USER"; expiresIn: number; accessToken: string; refreshToken: string }`
- `AuthSignUpRequestDto`: `{ email: string; name: string; country?: string; password: string }`
- `ResetPasswordCreateRequestDto`: `{ email: string }` → `ResetPasswordCreteResponseDto`: `{ expiredDate: string; to: string; token: string; url: string }`
- `ResetPasswordVerifyRequestDto`: `{ otp: string }`
- `ResetPasswordResetRequestDto`: `{ newPassword: string }`
- `SessionListResponseDto`: `{ _id, status: "ACTIVE" | "REVOKED", expiredAt, revokeAt, ip, userAgent, method, originalUrl, ... }`

## 3. 待确认配置项
1. 开发环境 `x-api-key` 的来源（是否通过 `.env.development` / `VITE_API_KEY` 注入，避免硬编码提交到仓库）。
2. 是否保留 `code-login.vue`（当前 `identity-service` 文档中无手机验证码登录接口，仅有邮箱+密码与 Apple/Google 社交登录）。
3. `src/services/axios/index.ts` 是否直接改为适配 `statusCode` 响应结构。
