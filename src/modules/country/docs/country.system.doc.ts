import { applyDecorators } from "@nestjs/common"
import {
	Doc,
	DocAuth,
	DocResponsePaging
} from "src/common/doc/decorators/doc.decorator"
import { CountryListResponseDto } from "src/modules/country/dtos/response/country.list.response.dto"

export function CountrySystemListDoc(): MethodDecorator {
	return applyDecorators(
		Doc({ summary: "获取所有国家列表" }),
		DocAuth({ xApiKey: true }),
		DocResponsePaging<CountryListResponseDto>("country.list", {
			dto: CountryListResponseDto
		})
	)
}
