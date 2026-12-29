import { SERVICE_NAMES } from "@boilerplate/contracts"
import { Public } from "@boilerplate/core"
import { Controller, Get } from "@nestjs/common"
import { ApiOperation, ApiTags } from "@nestjs/swagger"

@ApiTags("health")
@Public()
@Controller({ path: "/health" })
export class HealthSystemController {
	@ApiOperation({ summary: "存活探针" })
	@Get("/live")
	live() {
		return {
			status: "ok",
			service: SERVICE_NAMES.INFRASTRUCTURE
		}
	}

	@ApiOperation({ summary: "就绪探针" })
	@Get("/ready")
	ready() {
		return {
			status: "ok",
			service: SERVICE_NAMES.INFRASTRUCTURE
		}
	}
}
