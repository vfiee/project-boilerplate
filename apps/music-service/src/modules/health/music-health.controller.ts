import { EVENT_BUS, IEventBus } from "@boilerplate/core"
import { EVENT_TOPICS, SERVICE_NAMES } from "@boilerplate/contracts"
import { Controller, Get, Inject } from "@nestjs/common"
import { Public } from "../../common/auth/music-auth.decorator"

@Controller("music")
export class MusicHealthController {
	constructor(
		@Inject(EVENT_BUS)
		private readonly eventBus: IEventBus
	) {}

	@Public()
	@Get("health")
	health() {
		return { status: "ok", service: SERVICE_NAMES.MUSIC }
	}

	@Public()
	@Get("ping-event")
	async pingEvent() {
		return this.eventBus.publish(
			EVENT_TOPICS.AUDIT_RECORDED,
			{
				action: "MUSIC_PING",
				resource: "music-service"
			},
			{ source: SERVICE_NAMES.MUSIC }
		)
	}
}
