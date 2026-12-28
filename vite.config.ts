import { defineConfig } from "vite-plus"

export default defineConfig({
	staged: {
		"*": "vp check --fix"
	},
	fmt: {
		ignorePatterns: [
			"dist/**",
			"coverage/**",
			"logs/**",
			"node_modules/**",
			"apps/identity-service/src/metadata.ts",
			"packages/infra-core/src/templates/**",
			"swagger.json",
			"pnpm-lock.yaml",
			".trellis/**",
			".agent/**",
			".agents/**",
			".codex/**"
		],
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
		endOfLine: "lf"
	},
	lint: {
		ignorePatterns: [
			"dist/**",
			"coverage/**",
			"logs/**",
			"node_modules/**",
			"apps/identity-service/src/metadata.ts",
			"packages/infra-core/src/templates/**",
			"scripts/runtime-paths.js",
			".trellis/**",
			".agent/**",
			".agents/**",
			".codex/**"
		],
		rules: {
			"@typescript-eslint/no-explicit-any": "off",
			"no-unused-vars": [
				"warn",
				{
					args: "all",
					argsIgnorePattern: "^_",
					caughtErrors: "all",
					caughtErrorsIgnorePattern: "^_",
					destructuredArrayIgnorePattern: "^_",
					varsIgnorePattern: "^_",
					ignoreRestSiblings: true
				}
			]
		}
	}
})
