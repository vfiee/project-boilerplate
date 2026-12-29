import swc from "unplugin-swc"
import { resolve } from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
	resolve: {
		alias: {
			"@boilerplate/contracts": resolve(
				import.meta.dirname,
				"packages/contracts/src"
			),
			"@boilerplate/core": resolve(import.meta.dirname, "packages/core/src"),
			"@boilerplate/database": resolve(
				import.meta.dirname,
				"packages/database/src"
			),
			"@boilerplate/storage": resolve(
				import.meta.dirname,
				"packages/storage/src"
			),
			"@boilerplate/notify": resolve(
				import.meta.dirname,
				"packages/notify/src"
			),
			src: resolve(import.meta.dirname, "apps/identity-service/src"),
			"@app": resolve(import.meta.dirname, "apps/identity-service/src")
		}
	},
	plugins: [
		swc.vite({
			swcrc: false,
			module: { type: "es6" },
			jsc: {
				target: "esnext",
				parser: {
					syntax: "typescript",
					decorators: true,
					dynamicImport: true
				},
				transform: {
					legacyDecorator: true,
					decoratorMetadata: true
				}
			}
		})
	],
	test: {
		globals: true,
		environment: "node",
		include: ["test/e2e/**/*.e2e-spec.ts"],
		testTimeout: 15000
	}
})
