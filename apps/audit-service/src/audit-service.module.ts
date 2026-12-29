import { CommonI18nModule, InternalKeyGuard } from "@boilerplate/core"
import {
	EVENT_TOPICS,
	IAuditRecordedEvent,
	IEventEnvelope,
	SERVICE_NAMES
} from "@boilerplate/contracts"
import {
	Controller,
	Get,
	Injectable,
	Logger,
	Module,
	Optional,
	UseGuards
} from "@nestjs/common"

export const MAX_AUDIT_RECORDS = 1000

@Injectable()
export class AuditService {
	private readonly logger = new Logger(AuditService.name)
	private readonly records: IEventEnvelope<IAuditRecordedEvent>[] = []

	constructor(@Optional() private readonly maxRecords = MAX_AUDIT_RECORDS) {}

	async record(event: IEventEnvelope<IAuditRecordedEvent>): Promise<void> {
		if (this.records.length >= this.maxRecords) {
			this.records.shift()
		}
		this.records.push(event)
		this.logger.log(
			`[Audit] action=${event.payload.action} resource=${event.payload.resource} traceId=${event.traceId}`
		)
	}

	list(): IEventEnvelope<IAuditRecordedEvent>[] {
		return [...this.records]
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

	@UseGuards(InternalKeyGuard)
	@Get("records")
	records() {
		return this.auditService.list()
	}
}

@Module({
	imports: [CommonI18nModule],
	controllers: [AuditController],
	providers: [AuditService],
	exports: [AuditService]
})
export class AuditServiceModule {}
