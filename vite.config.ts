import { URL, fileURLToPath } from "node:url"
import { visualizer } from "rollup-plugin-visualizer"
import { defineConfig, loadEnv } from "vite-plus"
import type { PluginOption } from "vite"
import { getBuildTime, setupVitePlugins } from "./build"
import { getProxyConfig } from "./src/config/env"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	const viteEnv = loadEnv(mode, process.cwd())
	const buildTime = getBuildTime()
	const isProd = mode === "production" || viteEnv.PROD === "true"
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
		build: {
			sourcemap: isProd,
			rollupOptions: {
				plugins: [
					visualizer({
						open: false, // 不自动打开分析报告
						filename: "stats.html", // 输出文件的名称
						gzipSize: true, // 显示gzip后的大小
						brotliSize: true // 显示brotli压缩后的大小
					}) as PluginOption
				]
			}
		},
		plugins: setupVitePlugins(viteEnv, buildTime, isProd),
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
