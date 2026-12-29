import { Request } from "express"
import { ResponsePagingMetadataPaginationRequestDto } from "../../response/dtos/response.paging.dto"

export interface IRequestApp<
	T = any,
	TUser = any,
	TApiKey = any
> extends Request {
	apiKey?: TApiKey
	user?: T

	__user?: TUser
	__language: string
	__version: string

	__pagination?: ResponsePagingMetadataPaginationRequestDto
}
