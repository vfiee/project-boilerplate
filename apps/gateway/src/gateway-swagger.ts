import { NestNodeApplication } from "@nestjs/platform-node"
import { GATEWAY_ROUTES, IGatewayRouteRule } from "./gateway.module"

export interface IGatewaySwaggerTarget {
	key: string
	label: string
	route: IGatewayRouteRule
	upstreamOrigin: string
	upstreamPathPrefix: string
}

export function getGatewaySwaggerTargets(
	env: NodeJS.ProcessEnv = process.env
): IGatewaySwaggerTarget[] {
	return GATEWAY_ROUTES.map(route => {
		const rawTarget = env[route.targetEnv] || route.defaultTarget
		const parsed = new URL(rawTarget)
		const upstreamPathPrefix = parsed.pathname.replace(/\/+$/, "")
		const key = route.service.replace(/-service$/, "")
		return {
			key,
			label: `${route.service} (${route.prefix})`,
			route,
			upstreamOrigin: parsed.origin,
			upstreamPathPrefix
		}
	})
}

export function rewriteOpenApiForGateway(
	rawDoc: Record<string, any>,
	target: IGatewaySwaggerTarget,
	gatewayBaseUrl: string
): Record<string, any> {
	const rewrittenPaths: Record<string, any> = {}
	const sourcePaths = (rawDoc?.paths ?? {}) as Record<string, any>

	for (const [path, pathItem] of Object.entries(sourcePaths)) {
		if (
			target.upstreamPathPrefix &&
			path !== target.upstreamPathPrefix &&
			!path.startsWith(`${target.upstreamPathPrefix}/`)
		) {
			continue
		}
		const stripped = target.upstreamPathPrefix
			? path.slice(target.upstreamPathPrefix.length)
			: path
		const publicPath = `${target.route.prefix}${stripped.startsWith("/") ? stripped : `/${stripped}`}`
		rewrittenPaths[publicPath] = pathItem
	}

	return {
		...rawDoc,
		info: {
			...rawDoc?.info,
			title: `${target.route.service} (via Gateway)`,
			description: `Gateway-proxied OpenAPI spec (${target.route.prefix})`
		},
		servers: [{ url: gatewayBaseUrl.replace(/\/+$/, "") }],
		paths: rewrittenPaths
	}
}

export function renderAggregateSwaggerHtml(
	targets: IGatewaySwaggerTarget[]
): string {
	const urls = targets.map(t => ({
		name: t.label,
		url: `/docs-aggregate/${t.key}.json`
	}))
	return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>API Docs (Gateway Aggregated)</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      SwaggerUIBundle({
        dom_id: '#swagger-ui',
        urls: ${JSON.stringify(urls)},
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: 'StandaloneLayout',
        persistAuthorization: true
      });
    };
  </script>
</body>
</html>`
}

export function setupGatewaySwaggerAggregator(
	app: NestNodeApplication,
	port: number
): void {
	if (process.env.NODE_ENV === "production") {
		return
	}

	const targets = getGatewaySwaggerTargets()
	const gatewayBaseUrl =
		process.env.GATEWAY_PUBLIC_URL || `http://127.0.0.1:${port}`
	const httpAdapter = app.getHttpAdapter()

	httpAdapter.get("/docs-aggregate", (_req: any, res: any) => {
		res.setHeader("content-type", "text/html; charset=utf-8")
		res.send(renderAggregateSwaggerHtml(targets))
	})

	httpAdapter.get("/docs-aggregate/:file", async (req: any, res: any) => {
		const rawFile = String(req.params?.file || "")
		const key = rawFile.replace(/\.json$/, "")
		const target = targets.find(t => t.key === key)
		if (!target) {
			res.status(404).json({
				statusCode: 404,
				message: `Unknown swagger service: ${key}`
			})
			return
		}

		try {
			const response = await fetch(`${target.upstreamOrigin}/docs-json`)
			if (!response.ok) {
				res.status(502).json({
					statusCode: 502,
					message: `Failed to fetch upstream OpenAPI spec (${target.route.service})`
				})
				return
			}
			const rawDoc = (await response.json()) as Record<string, any>
			const rewritten = rewriteOpenApiForGateway(rawDoc, target, gatewayBaseUrl)
			res.json(rewritten)
		} catch (err: any) {
			res.status(502).json({
				statusCode: 502,
				message: `Upstream OpenAPI fetch error: ${err?.message || "unknown"}`
			})
		}
	})
}
