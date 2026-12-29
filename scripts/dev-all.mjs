import { spawn } from "child_process"
import { existsSync, watch } from "fs"
import { dirname, resolve } from "path"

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

const sharedDirs = ["libs", "src"].filter(dir => existsSync(resolve(dir)))
const runners = []
let shuttingDown = false

function killChild(child) {
	return new Promise(resolveKill => {
		if (!child || child.exitCode !== null || child.killed) {
			resolveKill()
			return
		}
		const onExit = () => resolveKill()
		child.once("exit", onExit)
		if (process.platform === "win32") {
			spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
				stdio: "ignore"
			})
		} else {
			child.kill("SIGTERM")
		}
	})
}

function createRunner(svc) {
	const prefix = `[${svc.name}:${svc.port}]`
	const watchDirs = [
		resolve(dirname(svc.entry)),
		...sharedDirs.map(d => resolve(d))
	]
	let child = null
	let restartTimer = null
	let restarting = false

	const start = () => {
		child = spawn(
			process.execPath,
			["-r", "ts-node/register", "-r", "tsconfig-paths/register", svc.entry],
			{ stdio: ["ignore", "pipe", "pipe"], env: svc.env ?? process.env }
		)
		const current = child
		current.stdout.on("data", chunk =>
			process.stdout.write(`${prefix} ${chunk}`)
		)
		current.stderr.on("data", chunk =>
			process.stderr.write(`${prefix} ${chunk}`)
		)
		current.on("exit", code => {
			if (!restarting && !shuttingDown) {
				console.log(`${prefix} exited with code ${code}`)
			}
		})
	}

	const restart = async filename => {
		if (shuttingDown || restarting) return
		restarting = true
		console.log(`${prefix} restarting (${filename})...`)
		await killChild(child)
		restarting = false
		if (!shuttingDown) {
			start()
		}
	}

	const watchers = watchDirs.map(dir =>
		watch(dir, { recursive: true }, (_event, filename) => {
			if (!filename || !/\.(ts|js|json)$/i.test(String(filename))) return
			clearTimeout(restartTimer)
			restartTimer = setTimeout(() => {
				restart(filename)
			}, 300)
		})
	)

	start()

	return {
		stop: async () => {
			clearTimeout(restartTimer)
			for (const w of watchers) w.close()
			await killChild(child)
		}
	}
}

for (const svc of services) {
	runners.push(createRunner(svc))
}

const shutdown = async () => {
	if (shuttingDown) return
	shuttingDown = true
	await Promise.all(runners.map(r => r.stop()))
	process.exit(0)
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)
