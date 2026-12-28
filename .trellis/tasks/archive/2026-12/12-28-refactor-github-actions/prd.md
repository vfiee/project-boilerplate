# 重构 GitHub Actions：统一 Vite+ 格式化/校验与跨编辑器一致性

## 1. 背景与实测现状

基于对当前仓库 `.github/workflows/`、`package.json`、`eslint.config.mjs`、`.prettierrc.js`、`.prettierignore` 与 `ci/` 的实测检查，存在以下问题：

| 位置 | 当前问题 |
| --- | --- |
| 格式化/校验工具链 | 分散使用 `eslint` + `prettier` + `@vyron/prettier-config` + `lint-staged` + `tsc --noEmit`；`prettier --check` 报 373 个文件差异（含 CRLF/LF 与 `pnpm-lock.yaml`） |
| 跨编辑器/跨平台 | 缺少 `.editorconfig` 统一约束（Windows CRLF vs macOS/Linux LF、缩进、末尾换行），不同编辑器/电脑容易产生无意义 diff |
| `.github/workflows/linter.yml` | 仅 PR 到 `main` / `development` 触发，未覆盖 `push` 与 `nestjs` 分支 |
| `.github/workflows/test.yml` | 仅 `push` 到 `main` 触发，与 `linter.yml` 重复安装依赖与类型检查 |
| `.github/workflows/docker-build.yml` | 每次 `push` 到 `main` 都构建 5 个镜像但 `push: false`，未传 `PORT` / `HEALTH_PATH` build-args，未上传产物 |
| `.github/workflows/release.yml` | 遗留旧项目 AWS ECR / EC2 / SSM 部署流程，引用已废弃的 `ci/dockerfile` |
| `.github/workflows/release-version.yml` | 仅支持手动 `workflow_dispatch`，使用未固定的 `@main` / `@master` 分支 |
| `ci/dockerfile` | 遗留旧 Dockerfile（注意：`ci/jwks-server/` 仍被 `docker-compose.yml` 使用，**必须保留**） |

---

## 2. 执行阶段拆解

### 阶段 A：统一接入 Vite+（`vite-plus`）作为唯一格式化与校验工具
1. **安装 `vite-plus`（`devDependencies`）**：提供统一 CLI `vp`（`vp fmt`、`vp lint`、`vp check`）。
2. **在根 `vite.config.ts` 集中配置 `fmt`、`lint`、`staged`**（单一配置源，不再散落 `.oxfmtrc.json` / `.oxlintrc.json`）：
   - `fmt`（Oxfmt）：
     - `ignorePatterns`: `["dist/**", "coverage/**", "logs/**", "src/metadata.ts", "src/templates/**", "pnpm-lock.yaml", ".trellis/**"]`
     - 与项目既有风格对齐（如 `singleQuote`、`semi`、`trailingComma`、`tabWidth`、`useTabs`、`endOfLine: "lf"`、`sortPackageJson` 等）
   - `lint`（Oxlint）：
     - `ignorePatterns`: `["dist/**", "coverage/**", "logs/**", "src/metadata.ts", ".trellis/**"]`
     - 开启 `options: { typeAware: true, typeCheck: true }` 或与 `pnpm typecheck` 配合（验证 NestJS 装饰器与现有 `tsconfig.json` 兼容性后确定）
     - 迁移必要的规则（如未使用变量忽略 `_` 前缀）
   - `staged`：
     - `"*": "vp check --fix"`（提交前自动格式化与修复校验）
3. **更新 `package.json` 脚本**：
   - `fmt`: `vp fmt`
   - `fmt:check`: `vp fmt --check`
   - `lint`: `vp lint`
   - `lint:fix`: `vp lint --fix`
   - `check`: `vp check`
   - `check:fix`: `vp check --fix`
4. **移除被替代的分散依赖与配置文件**：
   - 依赖：`eslint`、`@eslint/js`、`eslint-config-prettier`、`typescript-eslint`、`prettier`、`@vyron/prettier-config`（视兼容性验证后再移除）
   - 文件：`eslint.config.mjs`、`.prettierrc.js`、`.prettierignore`（确认所有规则已迁移至 `vite.config.ts` 后删除）

### 阶段 B：保障不同编辑器 / 不同电脑代码格式一致
1. **新增 `.editorconfig`**（所有主流编辑器原生支持：VS Code、WebStorm/IDEA、Neovim、Zed、Sublime）：
   - `root = true`
   - `charset = utf-8`
   - `end_of_line = lf`
   - `insert_final_newline = true`
   - `trim_trailing_whitespace = true`
   - 缩进风格/宽度与 `vite.config.ts` 中 `fmt` 配置**严格保持一致**
   - `*.md` 保留尾随空格（`trim_trailing_whitespace = false`）
2. **校验并完善 `.gitattributes`**：
   - 强制文本文件提交与检出统一为 LF（`* text=auto eol=lf`）
   - 明确 `*.ps1`、`*.bat`、`*.cmd` 按 Windows 规范或 CRLF 处理，图片/二进制文件标记为 `binary`
3. **统一 `.vscode/settings.json` 与 `.vscode/extensions.json`**：
   - 推荐 Oxc / Vite+ 扩展（并移除已停用的 Prettier / ESLint 默认 formatter 冲突配置）
   - 配置保存自动格式化、保存时执行修复（`editor.formatOnSave: true`）与 `files.eol: "\n"`
4. **一次性执行基线格式化**：
   - 运行 `vp fmt`（并视需要 `git add --renormalize .`）
   - **单独提交**为纯格式化 commit（`style: unify formatting with vite-plus and editorconfig`），避免与 CI 工作流改动混杂。

### 阶段 C：清理遗留 CI 文件
1. 删除 5 个旧 workflow：
   - `.github/workflows/linter.yml`
   - `.github/workflows/test.yml`
   - `.github/workflows/docker-build.yml`
   - `.github/workflows/release.yml`
   - `.github/workflows/release-version.yml`
2. 删除遗留 `ci/dockerfile`（**保留** `ci/jwks-server/`）。

### 阶段 D：新增统一提交门禁 `.github/workflows/ci.yml`
- **触发条件**：
  - `push`（所有分支，含 `main`、`nestjs`）
  - `pull_request`
  - `workflow_dispatch`
- **并发控制**：
  ```yaml
  concurrency:
    group: ci-${{ github.workflow }}-${{ github.ref }}
    cancel-in-progress: true
  ```
- **最小权限**：`permissions: { contents: read }`
- **执行步骤（`ubuntu-latest`，Node `22`，单 Job 复用缓存）**：
  1. `actions/checkout@v4`
  2. `pnpm/action-setup@v4`
  3. `actions/setup-node@v4`（`node-version: "22"`，`cache: "pnpm"`）
  4. `pnpm install --frozen-lockfile`
  5. `pnpm check`（Vite+ 一体化门禁：`vp fmt --check` + `vp lint` + 类型检查）
  6. `pnpm typecheck`（若 `vp check` 未启用内置 `typeCheck`，则保留显式 `tsc --noEmit`）
  7. `pnpm test:cov`（Vitest **100% 覆盖率**门禁）
  8. `pnpm test:e2e`（E2E 测试）
  9. `pnpm build`（NestJS + SWC 编译）
- **失败产物**：`if: failure()` 时上传 `coverage/`（`retention-days: 7`）。

### 阶段 E：新增 Tag 镜像构建与发布 `.github/workflows/docker-release.yml`
- **触发条件**：
  - `push.tags: ["v*"]`
  - `workflow_dispatch`
- **最小权限**：
  ```yaml
  permissions:
    contents: write   # 创建 GitHub Release 并上传资产
    packages: write   # 推送镜像到 ghcr.io
  ```
- **微服务构建矩阵**（与根 `dockerfile` 和实际端口/健康检查路径严格对应）：

| `service` | `port` | `health_path` | 镜像名（全小写） |
| --- | --- | --- | --- |
| `gateway` | `7002` | `/health/live` | `ghcr.io/<owner>/<repo>-gateway` |
| `identity-service` | `7003` | `/system/health/live` | `ghcr.io/<owner>/<repo>-identity-service` |
| `audit-service` | `7004` | `/audit/health` | `ghcr.io/<owner>/<repo>-audit-service` |
| `infra-service` | `7005` | `/infra/health` | `ghcr.io/<owner>/<repo>-infra-service` |
| `demo-service` | `7006` | `/demo/health` | `ghcr.io/<owner>/<repo>-demo-service` |

- **Job 1: `build-and-push`**
  1. `actions/checkout@v4`
  2. 计算全小写镜像名（GHCR 强制小写）：`ghcr.io/${OWNER_LC}/${REPO_LC}-${SERVICE}`
  3. `docker/setup-buildx-action@v3`
  4. `docker/login-action@v3`（`registry: ghcr.io`，使用内置 `GITHUB_TOKEN`）
  5. `docker/metadata-action@v5`（生成 `v*`、`major.minor`、`sha-xxxxxxx`、正式 tag 的 `latest`）
  6. `docker/build-push-action@v6`（`file: dockerfile`、`platforms: linux/amd64`、`push: true`、`build-args: SERVICE / PORT / HEALTH_PATH`、GHA Buildx 缓存）
  7. 输出 `manifest-${{ matrix.service }}.json` 并通过 `actions/upload-artifact@v4` 上传。
- **Job 2: `release`**（`needs: [build-and-push]`，`if: startsWith(github.ref, 'refs/tags/v')`）
  1. `actions/download-artifact@v4` 汇总全部 5 份 manifest
  2. 生成 `images-manifest.json` 与 Markdown 拉取清单
  3. `softprops/action-gh-release@v2` 创建/更新对应 tag 的 GitHub Release（`generate_release_notes: true`，附带 `images-manifest.json`）。

### 阶段 F：文档更新与验收验证
1. 更新 `README.md`：说明 Vite+（`vp fmt` / `vp lint` / `vp check`）、跨编辑器配置（`.editorconfig` / `.gitattributes` / `.vscode`）以及 CI/CD 流程（提交门禁与 `v*` Tag 镜像发布）。
2. 本地全量跑通：`pnpm check`、`pnpm typecheck`、`pnpm test:cov`、`pnpm test:e2e`、`pnpm build`。
3. 校验 `.github/workflows/*.yml` 语法合法，确认无 `@main`/`@master`、无遗留 `ci/dockerfile` / `AWS_ECR` 引用。
4. 提交并推送至 `origin/nestjs`。

---

## 3. 验收标准

- [ ] 全项目统一通过 `vite.config.ts` 的 `fmt` / `lint` / `staged` 管理格式化与校验
- [ ] 已配置 `.editorconfig` + `.gitattributes` + `.vscode/settings.json` + `.vscode/extensions.json`，更换不同编辑器/OS 格式完全一致
- [ ] `.github/workflows/` 仅保留 `ci.yml` 与 `docker-release.yml`，所有 Action 固定主版本
- [ ] `ci.yml` 在每次分支 `push` 与 `pull_request` 执行 `pnpm check` + 测试（100% 覆盖率）+ E2E + 构建
- [ ] `docker-release.yml` 在每次 `v*` tag 构建 5 个微服务镜像、推送到 GHCR 并创建 GitHub Release 附带 `images-manifest.json`
- [ ] `ci/dockerfile` 已移除，`ci/jwks-server/` 保留
- [ ] 本地全部质量门禁通过

## 4. 风险与注意事项

- **Vite+ 与 Vitest / SWC 兼容**：本仓库已有 `vitest.config.mts`（100% 覆盖率门禁），引入 `vite.config.ts` 时需确认 `vp check` / `pnpm test:cov` 互不冲突（`vite.config.ts` 仅承载 `fmt` / `lint` / `staged`）。
- **NestJS 装饰器 & Oxlint `typeAware`**：若 Oxlint 的 `typeCheck` 与 NestJS `emitDecoratorMetadata` 或 `tsconfig.json` 存在差异，则保留 `pnpm typecheck`（`tsc --noEmit`）作为类型检查准绳。
- **跨平台行尾符**：`git add --renormalize .` 与 `vp fmt` 会触及大量历史文件，必须独立成一个纯格式化 commit，便于审查。
- **GHCR 镜像可见性**：默认继承仓库权限（私仓则私有），如需外部无鉴权拉取需在 GitHub Packages 页面手动设为 Public。
