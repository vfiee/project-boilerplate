# 依赖优化策略与约束

## 1. 已知约束
- **`vite-plus@1.12.0`** 内部依赖 `@voidzero-dev/vite-plus-core@8.4.5000`，因此所有 Vite 插件必须兼容 Vite 8。
- **`typescript`**：暂缓升级至 `7.x`（`@volar/typescript` 要求 `typescript < 7`），维持 `~5.8.3` 或 `5.x` 最新。
- **`unocss`**：已升级至 `66.15.0`（支持 Vite 8），保持锁定。

## 2. 分层升级原则
1. **先清理再升级**：先移除未使用的包，减少无关变更与冲突面。
2. **先消除 peer 告警**：优先解决 `vite-plugin-vue-devtools@7.7.2` → `^8.2.1`。
3. **补丁/次版本与主版本严格分离**：每批升级单独验证与提交，出问题可精准回滚。

## 3. 统一验证命令
```bash
pnpm peers check
vp check
pnpm type-check
pnpm build
pnpm build:test
```
