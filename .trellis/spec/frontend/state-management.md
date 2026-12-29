# State Management

> Actual state management conventions using **Pinia 4** (`defineStore` setup syntax).

---

## Global Stores (`src/stores/`)

Initialized in `src/stores/index.ts` via `setupStore(app)` and re-exported from `src/stores/index.ts`:

| Store | Path | Responsibility |
|---|---|---|
| `useAppStore` | `src/stores/modules/app/index.ts` | UI chrome flags (`reloadFlag`, `siderCollapse`, `fullContent`, `contentXScrollable`, `isMobile` breakpoint) |
| `useAuthStore` | `src/stores/modules/auth/index.ts` | `userInfo`, `roles`, `isLogin`, `loginLoading`, auth headers, `update` / `remove` / `logout` |
| `useMenu` | `src/stores/modules/menu/index.ts` | Menu list holder (`menus`, `initMenuStore`) |
| `useRouterStore` | `src/stores/modules/router/index.ts` | Dynamic routes, `cachedRoutes`, `uncachedRoutes`, `menus`, `breadcrumbs` |
| `useTabStore` | `src/stores/modules/tab/index.ts` | Open tabs, `homeTab`, `activeTabId`, tab retention & `beforeunload` caching |
| `useThemeStore` | `src/stores/modules/theme/index.ts` | Theme scheme, colors, layout mode, Ant Design Vue token config, `settingsJson`, `resetStore` |

## Pattern Conventions

- Always use Pinia **setup store** style: `defineStore('name', () => { ... return { ... } })`.
- Put pure helper functions and shared interfaces in sibling `share.ts` / `shared.ts` files (e.g. `src/stores/modules/router/share.ts`, `src/stores/modules/tab/shared.ts`, `src/stores/modules/theme/share.ts`).
- Persist client preferences and tokens via `getStorage<T>` / `setStorage<T>` from `src/utils/storage/index.ts` with constants from `src/config/constant/index.ts`.
- Keep local component state inside components/composables; promote to a Pinia store only when shared across layout, guards, or multiple views.
