import { Request } from "express"
import { ResponsePagingMetadataPaginationRequestDto } from "src/common/response/dtos/response.paging.dto"
import { ApiKeyPayloadDto } from "src/modules/api-key/dtos/api-key.payload.dto"
import { IAuthJwtAccessTokenPayload } from "src/modules/auth/interfaces/auth.interface"
import { IUserDoc } from "src/modules/user/interfaces/user.interface"

export interface IRequestApp<T = IAuthJwtAccessTokenPayload> extends Request {
	apiKey?: ApiKeyPayloadDto
	user?: T

	__user?: IUserDoc
	__language: string
	__version: string

	__pagination?: ResponsePagingMetadataPaginationRequestDto
}
