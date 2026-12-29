# Quality Guidelines

> Code quality, formatting, and verification standards for frontend development.

---

## Toolchain

This project uses **Vite+ (`vite-plus`)** as its unified toolchain, configured inside `vite.config.ts`:

- **Formatter**: `oxfmt` (`vp fmt` / `vp fmt --check`)
- **Linter**: `oxlint` (`vp lint`)
- **Combined check**: `vp check` / `vp check --fix`
- **Git hooks**: `vp hooks enable` (`.vite-hooks/_`) runs `vp check --fix` on staged files before every commit
- **Type check**: `pnpm type-check` (`vue-tsc -b --noEmit`)

## Formatting & Cross-Editor Consistency

- `.gitattributes` enforces `* text=auto eol=lf` across all OSes.
- `.editorconfig` and `.vscode/settings.json` enforce UTF-8, LF, tab indentation (`tabWidth: 2`), `semi: false`, double quotes, `trailingComma: "none"`, `arrowParens: "avoid"`, and `endOfLine: "lf"`.
- Recommended VS Code extensions (`.vscode/extensions.json`): `Vue.volar`, `oxc.oxc-vscode`, `editorconfig.editorconfig`.

## Forbidden Patterns

- Do **not** add `.js` source files under `src/` or `build/` (`allowJs: false`).
- Do **not** re-introduce `lodash-es` — use `es-toolkit` or `es-toolkit/compat`.
- Do **not** upgrade `typescript` to `7.x` until `@volar/typescript` supports TS 7.
- Do **not** re-enable `server.open: true` or `visualizer({ open: true })` by default.

## Verification Checklist Before Commit

```bash
pnpm peers check
vp check
pnpm type-check
pnpm build
```
