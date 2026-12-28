import { applyDecorators } from "@nestjs/common"
import { Doc, DocAuth, DocResponse } from "src/common/doc/decorators/doc.decorator"
import { SettingCoreResponseDto } from "src/modules/setting/dtos/response/setting.core.response.dto"

export function SettingSystemCoreDoc(): MethodDecorator {
	return applyDecorators(
		Doc({ summary: "获取核心设置" }),
		DocAuth({ xApiKey: true }),
		DocResponse<SettingCoreResponseDto>("setting.core", {
			dto: SettingCoreResponseDto
		})
	)
}
