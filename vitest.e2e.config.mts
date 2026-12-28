import swc from "unplugin-swc"
import { resolve } from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
	resolve: {
		alias: {
			src: resolve(__dirname, "src"),
			"@app": resolve(__dirname, "src")
		}
	},
	plugins: [
		swc.vite({
			module: { type: "es6" }
		})
	],
	test: {
		globals: true,
		environment: "node",
		include: ["test/e2e/**/*.e2e-spec.ts"]
	}
})
