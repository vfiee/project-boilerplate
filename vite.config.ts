import { URL, fileURLToPath } from "node:url"
import { visualizer } from "rollup-plugin-visualizer"
import { defineConfig, loadEnv } from "vite-plus"
import type { PluginOption } from "vite"
import { getBuildTime, setupVitePlugins } from "./build"
import { getProxyConfig } from "./src/config/env"

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
	const viteEnv = loadEnv(mode, process.cwd())
	const buildTime = getBuildTime()
	const isServe = command === "serve"
	const enableAnalyze = viteEnv.VITE_ANALYZE === "true"
	const enableSourcemap = viteEnv.VITE_SOURCEMAP === "true"
	return {
		define: {
			BUILD_TIME: JSON.stringify(buildTime)
		},
		resolve: {
			alias: {
				"~": fileURLToPath(new URL("./", import.meta.url)),
				"@": fileURLToPath(new URL("./src", import.meta.url))
			}
		},
		server: {
			open: false,
			port: 4433,
			host: "0.0.0.0",
			proxy: getProxyConfig(),
			envPrefix: ["VITE_", "APP_"]
		},
		optimizeDeps: {
			include: [
				"vue",
				"vue-router",
				"pinia",
				"axios",
				"dayjs",
				"@iconify/vue",
				"es-toolkit/compat"
			]
		},
		build: {
			sourcemap: enableSourcemap ? "hidden" : false,
			assetsInlineLimit: 4096,
			reportCompressedSize: !process.env.CI,
			rollupOptions: {
				output: {
					entryFileNames: "assets/js/[name]-[hash].js",
					chunkFileNames: "assets/js/[name]-[hash].js",
					assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
					manualChunks(id: string) {
						if (!id.includes("node_modules")) return undefined
						if (
							id.includes("/vue/") ||
							id.includes("/@vue/") ||
							id.includes("/vue-router/") ||
							id.includes("/pinia/")
						) {
							return "vue-vendor"
						}
						if (
							id.includes("/ant-design-vue/") ||
							id.includes("/@ant-design/")
						) {
							return "antd-vendor"
						}
						if (
							id.includes("/axios/") ||
							id.includes("/dayjs/") ||
							id.includes("/es-toolkit/") ||
							id.includes("/@vueuse/")
						) {
							return "utils-vendor"
						}
						return undefined
					}
				},
				plugins: enableAnalyze
					? [
							visualizer({
								open: false,
								filename: "stats.html",
								gzipSize: true,
								brotliSize: true
							}) as PluginOption
						]
					: []
			}
		},
		plugins: setupVitePlugins(viteEnv, buildTime, isServe),
		fmt: {
			printWidth: 80,
			tabWidth: 2,
			useTabs: true,
			semi: false,
			singleQuote: false,
			quoteProps: "as-needed",
			jsxSingleQuote: false,
			trailingComma: "none",
			bracketSpacing: true,
			bracketSameLine: true,
			arrowParens: "avoid",
			proseWrap: "never",
			vueIndentScriptAndStyle: false,
			endOfLine: "lf",
			ignorePatterns: [
				"dist/**",
				"node_modules/**",
				".trellis/**",
				".agent/**",
				"stats.html",
				"pnpm-lock.yaml",
				"src/typings/components.d.ts",
				"src/typings/auto-imports.d.ts"
			]
		},
		lint: {
			ignorePatterns: [
				"dist/**",
				"node_modules/**",
				".trellis/**",
				".agent/**",
				"stats.html"
			],
			options: {
				typeAware: false,
				typeCheck: false
			}
		},
		staged: {
			"*.{ts,tsx,vue,js,jsx,mjs,cjs,json,css,less,html,md}": "vp check --fix"
		}
	}
})
