import { Controller, Get, Inject, Module } from "@nestjs/common"
import { EVENT_TOPICS, SERVICE_NAMES } from "../../../packages/contracts/src"
import { EVENT_BUS, IEventBus, LogEventBusService } from "../../../packages/common/src"

@Controller("demo")
export class DemoController {
	constructor(
		@Inject(EVENT_BUS)
		private readonly eventBus: IEventBus
	) {}

	@Get("health")
	health() {
		return { status: "ok", service: SERVICE_NAMES.DEMO }
	}

	@Get("ping-event")
	async pingEvent() {
		return this.eventBus.publish(
			EVENT_TOPICS.AUDIT_RECORDED,
			{
				action: "DEMO_PING",
				resource: "demo-service"
			},
			{ source: SERVICE_NAMES.DEMO }
		)
	}
}

@Module({
	controllers: [DemoController],
	providers: [
		{
			provide: EVENT_BUS,
			useClass: LogEventBusService
		}
	]
})
export class DemoServiceModule {}
