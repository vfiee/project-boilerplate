import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocResponse } from "@boilerplate/core"
import { HealthDatabaseResponseDto } from "src/modules/health/dtos/response/health.database.response.dto"
import { HealthInstanceResponseDto } from "src/modules/health/dtos/response/health.instance.response.dto"

export function HealthSystemCheckDatabaseDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "数据库健康检查API"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocResponse<HealthDatabaseResponseDto>("health.checkDatabase", {
			dto: HealthDatabaseResponseDto
		})
	)
}

export function HealthSystemCheckInstanceDoc(): MethodDecorator {
	return applyDecorators(
		Doc({
			summary: "实例健康检查API"
		}),
		DocAuth({
			xApiKey: false
		}),
		DocResponse<HealthInstanceResponseDto>("health.checkInstance", {
			dto: HealthInstanceResponseDto
		})
	)
}
