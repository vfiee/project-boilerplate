import swc from "unplugin-swc"
import { resolve } from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
	resolve: {
		alias: {
			"@boilerplate/common": resolve(
				import.meta.dirname,
				"packages/common/src"
			),
			"@boilerplate/contracts": resolve(
				import.meta.dirname,
				"packages/contracts/src"
			),
			src: resolve(import.meta.dirname, "src"),
			"@app": resolve(import.meta.dirname, "src")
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
