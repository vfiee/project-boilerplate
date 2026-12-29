import { spawn } from "child_process"
import { existsSync } from "fs"
import { resolve } from "path"

const defaultPubKey = resolve("keys/access-token.pub")
const gatewayEnv =
	!process.env.GATEWAY_JWT_SECRET &&
	!process.env.GATEWAY_JWT_PUBLIC_KEY_PATH &&
	existsSync(defaultPubKey)
		? { ...process.env, GATEWAY_JWT_PUBLIC_KEY_PATH: defaultPubKey }
		: process.env

const services = [
	{
		name: "gateway",
		entry: "apps/gateway/src/main.ts",
		port: 7002,
		env: gatewayEnv
	},
	{ name: "identity", entry: "apps/identity-service/src/main.ts", port: 7003 },
	{ name: "audit", entry: "apps/audit-service/src/main.ts", port: 7004 },
	{ name: "music", entry: "apps/music-service/src/main.ts", port: 7005 },
	{
		name: "infrastructure",
		entry: "apps/infrastructure-service/src/main.ts",
		port: 7006
	}
]

const children = services.map(svc => {
	const child = spawn(
		process.execPath,
		["-r", "ts-node/register", "-r", "tsconfig-paths/register", svc.entry],
		{ stdio: ["ignore", "pipe", "pipe"], env: svc.env ?? process.env }
	)
	const prefix = `[${svc.name}:${svc.port}]`
	child.stdout.on("data", chunk => process.stdout.write(`${prefix} ${chunk}`))
	child.stderr.on("data", chunk => process.stderr.write(`${prefix} ${chunk}`))
	child.on("exit", code => console.log(`${prefix} exited with code ${code}`))
	return child
})

const shutdown = () => {
	for (const child of children) {
		child.kill("SIGTERM")
	}
	process.exit(0)
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)
