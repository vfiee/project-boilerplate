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
		include: ["test/**/*.spec.ts"],
		exclude: ["test/e2e/**", "node_modules/**", "dist/**"],
		coverage: {
			provider: "v8",
			reporter: ["text", "html", "json-summary"],
			include: [
				"packages/core/src/bootstrap/env.ts",
				"packages/core/src/bootstrap/zod-env.ts",
				"packages/core/src/event-bus/event-bus.ts",
				"packages/core/src/http/exception-filter.ts",
				"packages/core/src/http/gateway-auth.guard.ts",
				"packages/core/src/http/internal-key.guard.ts",
				"packages/core/src/http/service-client.ts",
				"packages/core/src/http/zod-decorators.ts",
				"packages/core/src/http/zod-openapi.ts",
				"packages/core/src/http/zod-validation.pipe.ts",
				"packages/core/src/i18n/i18n.ts",
				"packages/core/src/observability/metrics.ts",
				"packages/core/src/resilience/distributed-lock.ts",
				"packages/core/src/resilience/idempotency.ts",
				"packages/core/src/helper/utils.ts",
				"packages/contracts/src/**/*.ts",
				"packages/database/src/decorators/database.decorator.ts",
				"packages/database/src/plugins/slow-query.plugin.ts",
				"packages/database/src/services/database.options.service.ts",
				"packages/database/src/services/database.service.ts",
				"packages/database/src/utils/database.utils.ts",
				"packages/storage/src/providers/local-storage.provider.ts",
				"packages/storage/src/services/storage.service.ts",
				"packages/notify/src/mail/providers/log-mail.provider.ts",
				"packages/notify/src/mail/services/mail.service.ts",
				"packages/notify/src/sms/providers/log-sms.provider.ts",
				"packages/notify/src/sms/services/sms.service.ts",
				"apps/gateway/src/gateway.module.ts",
				"apps/audit-service/src/audit-service.module.ts",
				"apps/music-service/src/modules/health/music-health.controller.ts",
				"apps/music-service/src/router/routes/routes.admin.module.ts",
				"apps/music-service/src/router/routes/routes.app.module.ts",
				"apps/music-service/src/modules/profile/controllers/user.admin.controller.ts",
				"apps/music-service/src/modules/profile/controllers/user.app.controller.ts",
				"apps/music-service/src/modules/profile/pipes/user.parse.pipe.ts",
				"apps/music-service/src/modules/profile/services/user.service.ts",
				"apps/identity-service/src/modules/policy/guards/policy.role.guard.ts",
				"apps/identity-service/src/modules/policy/guards/policy.ability.guard.ts"
			],
			thresholds: {
				lines: 100,
				functions: 100,
				branches: 100,
				statements: 100
			}
		}
	}
})
