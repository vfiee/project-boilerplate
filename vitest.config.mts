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
			"@boilerplate/database": resolve(
				import.meta.dirname,
				"packages/database/src"
			),
			"@boilerplate/nest-kit": resolve(
				import.meta.dirname,
				"packages/nest-kit/src"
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
				"packages/common/src/bootstrap/env.ts",
				"packages/common/src/http/exception-filter.ts",
				"packages/common/src/http/internal-key.guard.ts",
				"packages/common/src/http/service-client.ts",
				"packages/common/src/i18n/i18n.ts",
				"packages/common/src/messaging/event-bus.ts",
				"packages/common/src/observability/metrics.ts",
				"packages/common/src/resilience/distributed-lock.ts",
				"packages/common/src/resilience/idempotency.ts",
				"packages/common/src/utils/utils.ts",
				"packages/contracts/src/**/*.ts",
				"packages/database/src/decorators/database.decorator.ts",
				"packages/database/src/plugins/slow-query.plugin.ts",
				"packages/database/src/services/database.options.service.ts",
				"packages/database/src/services/database.service.ts",
				"packages/database/src/utils/database.utils.ts",
				"apps/infra-service/src/modules/storage/providers/local-storage.provider.ts",
				"apps/infra-service/src/modules/storage/services/storage.service.ts",
				"apps/infra-service/src/modules/mail/providers/log-mail.provider.ts",
				"apps/infra-service/src/modules/mail/services/mail.service.ts",
				"apps/infra-service/src/modules/messaging/providers/log-messaging.provider.ts",
				"apps/infra-service/src/modules/messaging/services/messaging.service.ts",
				"apps/gateway/src/gateway.module.ts",
				"apps/audit-service/src/audit-service.module.ts",
				"apps/demo-service/src/demo-service.module.ts",
				"apps/infra-service/src/infra-service.module.ts",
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
