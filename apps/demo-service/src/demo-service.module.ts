import {
	CommonI18nModule,
	EVENT_BUS,
	IEventBus,
	LogEventBusService
} from "@boilerplate/common"
import { EVENT_TOPICS, SERVICE_NAMES } from "@boilerplate/contracts"
import { Controller, Get, Inject, Module } from "@nestjs/common"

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
	imports: [CommonI18nModule],
	controllers: [DemoController],
	providers: [
		{
			provide: EVENT_BUS,
			useClass: LogEventBusService
		}
	]
})
export class DemoServiceModule {}
