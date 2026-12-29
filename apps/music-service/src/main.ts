import { bootstrapMicroservice } from "@boilerplate/core"
import { SERVICE_NAMES } from "@boilerplate/contracts"
import { MusicServiceModule } from "./music-service.module"

async function main() {
	const port = Number(process.env.MUSIC_SERVICE_PORT || 7005)
	await bootstrapMicroservice(MusicServiceModule, {
		serviceName: SERVICE_NAMES.MUSIC,
		port
	})
}

void main()
