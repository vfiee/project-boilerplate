import { Controller, Get, Injectable, Logger, Module } from "@nestjs/common"
import {
	EVENT_TOPICS,
	IAuditRecordedEvent,
	IEventEnvelope,
	SERVICE_NAMES
} from "@boilerplate/contracts"

@Injectable()
export class AuditService {
	private readonly logger = new Logger(AuditService.name)
	private readonly records: IEventEnvelope<IAuditRecordedEvent>[] = []

	async record(event: IEventEnvelope<IAuditRecordedEvent>): Promise<void> {
		this.records.push(event)
		this.logger.log(
			`[Audit] action=${event.payload.action} resource=${event.payload.resource} traceId=${event.traceId}`
		)
	}

	list(): IEventEnvelope<IAuditRecordedEvent>[] {
		return this.records
	}
}

@Controller("audit")
export class AuditController {
	constructor(private readonly auditService: AuditService) {}

	@Get("health")
	health() {
		return {
			status: "ok",
			service: SERVICE_NAMES.AUDIT,
			topic: EVENT_TOPICS.AUDIT_RECORDED
		}
	}

	@Get("records")
	records() {
		return this.auditService.list()
	}
}

@Module({
	controllers: [AuditController],
	providers: [AuditService],
	exports: [AuditService]
})
export class AuditServiceModule {}
