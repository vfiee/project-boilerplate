import {
	Controller,
	Delete,
	ForbiddenException,
	Get,
	NotFoundException,
	Param
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { PaginationQuery } from "@boilerplate/core"
import { PaginationListDto } from "@boilerplate/core"
import { PaginationService } from "@boilerplate/core"
import { RequestRequiredPipe } from "@boilerplate/core"
import { Response, ResponsePaging } from "@boilerplate/core"
import { IResponse, IResponsePaging } from "@boilerplate/core"
import { ApiKeyProtected } from "src/modules/api-key/decorators/api-key.decorator"
import {
	AuthJwtAccessProtected,
	AuthJwtPayload
} from "src/modules/auth/decorators/auth.jwt.decorator"
import {
	SessionSharedCurrentDoc,
	SessionSharedListDoc,
	SessionSharedRevokeDoc
} from "src/modules/session/docs/session.shared.doc"
import { SessionListResponseDto } from "src/modules/session/dtos/response/session.list.response.dto"
import { ENUM_SESSION_STATUS_CODE_ERROR } from "src/modules/session/enums/session.status-code.enum"
import { SessionActiveByUserParsePipe } from "src/modules/session/pipes/session.parse.pipe"
import { SessionDoc } from "src/modules/session/repository/entities/session.entity"
import { SessionService } from "src/modules/session/services/session.service"
import { UserProtected } from "src/modules/user/decorators/user.decorator"

@ApiTags("modules.shared.session")
@Controller({
	version: "1",
	path: "/session"
})
export class SessionSharedController {
	constructor(
		private readonly paginationService: PaginationService,
		private readonly sessionService: SessionService
	) {}

	@SessionSharedListDoc()
	@ResponsePaging("session.list")
	@UserProtected()
	@AuthJwtAccessProtected()
	@ApiKeyProtected()
	@Get("/list")
	async list(
		@AuthJwtPayload("user") user: string,
		@PaginationQuery()
		{ _search, _limit, _offset, _order }: PaginationListDto
	): Promise<IResponsePaging<SessionListResponseDto>> {
		const find: Record<string, any> = {
			..._search
		}

		const sessions: SessionDoc[] = await this.sessionService.findAllByUser(
			user,
			find,
			{
				paging: {
					limit: _limit,
					offset: _offset
				},
				order: _order
			}
		)
		const total: number = await this.sessionService.getTotalByUser(user, find)
		const totalPage: number = this.paginationService.totalPage(total, _limit)

		const mapped = this.sessionService.mapList(sessions)

		return {
			_pagination: { total, totalPage },
			data: mapped
		}
	}

	@SessionSharedCurrentDoc()
	@Response("session.current")
	@UserProtected()
	@AuthJwtAccessProtected()
	@ApiKeyProtected()
	@Get("/current")
	async current(
		@AuthJwtPayload("user") userId: string,
		@AuthJwtPayload("session") sessionId: string
	): Promise<IResponse<SessionListResponseDto>> {
		const session = await this.sessionService.findOneActiveByIdAndUser(
			sessionId,
			userId
		)
		if (!session) {
			throw new NotFoundException({
				statusCode: ENUM_SESSION_STATUS_CODE_ERROR.NOT_FOUND,
				message: "session.error.notFound"
			})
		}

		return {
			data: this.sessionService.mapList([session])[0]
		}
	}

	@SessionSharedRevokeDoc()
	@Response("session.revoke")
	@UserProtected()
	@AuthJwtAccessProtected()
	@ApiKeyProtected()
	@Delete("/revoke/:session")
	async revoke(
		@Param("session", RequestRequiredPipe, SessionActiveByUserParsePipe)
		session: SessionDoc,
		@AuthJwtPayload("session") sessionFromRequest: string
	): Promise<void> {
		if (session._id === sessionFromRequest) {
			throw new ForbiddenException({
				statusCode: ENUM_SESSION_STATUS_CODE_ERROR.FORBIDDEN_REVOKE,
				message: "session.error.forbiddenRevoke"
			})
		}

		await this.sessionService.updateRevoke(session)
	}
}
