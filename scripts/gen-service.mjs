import { cpSync, existsSync, readFileSync, writeFileSync } from "fs"
import { join } from "path"

const name = process.argv[2]
const port = process.argv[3] || "7007"

if (!name) {
	console.error("Usage: pnpm gen:service <service-name> [port]")
	process.exit(1)
}

const root = process.cwd()
const targetDir = join(root, "apps", `${name}-service`)
if (existsSync(targetDir)) {
	console.error(`Service already exists: ${targetDir}`)
	process.exit(1)
}

cpSync(join(root, "apps", "music-service"), targetDir, { recursive: true })
const mainPath = join(targetDir, "src", "main.ts")
const content = readFileSync(mainPath, "utf8")
	.replace(/7005/g, port)
	.replace(/SERVICE_NAMES\.MUSIC/g, `"${name}-service"`)
writeFileSync(mainPath, content)

console.log(`Created ${targetDir} (default port ${port}).`)
console.log(
	"Next: register it in packages/contracts/src/index.ts and apps/gateway/src/gateway.module.ts"
)
