# 优化完善 `packages/database`（`@boilerplate/database`）

## 1. 审计发现的真实问题

基于对 `packages/database/src/` 的逐行审计，发现以下 4 个具体问题：

| 级别 | 位置 | 问题 |
| --- | --- | --- |
| 🔴 **高危安全** | `decorators/database.decorator.ts` (`DatabaseHelperQueryContain`) | 直接 `new RegExp(value)` / `new RegExp(\`\\b${value}\\b\`)`，未转义正则特殊字符。用户输入 `(` 直接 500 崩溃，恶意输入 `(a+)+$` 可触发 **ReDoS** |
| 🟠 **健壮性** | `services/database.service.ts` (`commitTransaction` / `abortTransaction`) | 若 `commitTransaction()` 或 `abortTransaction()` 抛异常，后续 `session.endSession()` 不会执行，导致会话泄漏；缺少 `withTransaction<T>(fn)` 自动提交/回滚封装 |
| 🟡 **正确性** | `decorators/database.decorator.ts` (`DatabaseEntity`) | `timestamps: { createdAt, updatedAt }` 写在 `...options` 之后，强行覆盖了调用方传入的 `{ timestamps: false }`（如嵌套子实体 `StorageFileEntity`） |
| 🟡 **质量保障** | `vitest.config.mts` | `packages/database` 目前无单元测试与覆盖率门禁 |

## 2. 优化方案

### 2.1 修复正则注入与 ReDoS（`database.decorator.ts`）
- 新增 `escapeRegex(value: string): string`（转义 `[.*+?^${}()|[\]\\]`）。
- `DatabaseHelperQueryContain` 对 `value` 做 `escapeRegex` 处理后再构造 `RegExp`。

### 2.2 修复 `DatabaseEntity` 的 `timestamps` 覆盖问题（`database.decorator.ts`）
- 改为：
  ```ts
  timestamps:
  	options?.timestamps !== undefined
  		? options.timestamps
  		: { createdAt: "createdAt", updatedAt: "updatedAt" }
  ```
- 保留默认自动时间戳，同时尊重显式 `timestamps: false`。

### 2.3 加固事务生命周期（`database.service.ts`）
- `commitTransaction` / `abortTransaction` 使用 `try { ... } finally { await session.endSession() }`，确保任何异常下都释放会话。
- 新增推荐方法 `withTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T>`：自动开启事务、执行回调、成功提交、异常中止并始终关闭会话。
- 同步在 `IDatabaseService` 接口补充 `withTransaction` 签名。

### 2.4 补充 `DatabaseOptionService` 健壮性（`database.options.service.ts`）
- 当 `database.url` 缺失时抛出清晰中文/英文报错（接入 `DEFAULT_LANGUAGE` 或清晰异常）。
- 检查 `retryWrites` / `retryReads` 与超时配置默认值合理性。

### 2.5 测试与覆盖率门禁
- 新增 `test/database.spec.ts`，完整覆盖：
  - `escapeRegex` 与 `DatabaseHelperQueryContain`（含特殊字符 `(`、`(a+)+$`、`fullWord`）
  - `DatabaseEntity` 默认与显式 `timestamps: false`
  - `DatabaseService` 全部 filter/aggregate 方法、`commitTransaction` / `abortTransaction`（含异常时 `endSession` 仍执行）、`withTransaction`（成功提交 / 异常回滚）
- 将 `packages/database/src/decorators/database.decorator.ts` 与 `packages/database/src/services/database.service.ts` 纳入 `vitest.config.mts` **100% 覆盖率门禁**。

## 3. 验收标准

- [ ] `DatabaseHelperQueryContain` 对任意用户搜索字符串安全无 ReDoS / 无语法崩溃
- [ ] `@DatabaseEntity({ timestamps: false })` 正确生效，不再被默认配置覆盖
- [ ] `commitTransaction` / `abortTransaction` 在异常路径仍调用 `endSession()`，并提供 `withTransaction`
- [ ] `test/database.spec.ts` 全部通过且纳入 `vitest.config.mts` 保持 **100% 全指标覆盖率**
- [ ] `pnpm verify` 全绿（0 errors / 0 warnings）

## 4. 风险与说明

- 本次所有改动均保持向后兼容，不破坏现有 `apps/identity-service` 中所有 Repository 与 Service 调用。
- `DatabaseEntity` 修复后，显式声明 `{ timestamps: false }` 的子实体将真正不生成 `createdAt`/`updatedAt` 字段，符合原始意图。
