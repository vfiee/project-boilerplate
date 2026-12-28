import { Module } from "@nestjs/common"
import { SessionProcessor } from "src/modules/session/processors/session.processor"
import { SessionModule } from "src/modules/session/session.module"

@Module({
	imports: [SessionModule],
	providers: [SessionProcessor]
})
export class WorkerModule {}
