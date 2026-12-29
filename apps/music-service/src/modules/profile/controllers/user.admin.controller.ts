import { ZodValidationPipe } from "@boilerplate/core"
import { escapeRegex } from "@boilerplate/database"
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Put,
	Query
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { RequireAdminAuth } from "../../../common/auth/music-auth.decorator"
import { MUSIC_USER_DEFAULT_PER_PAGE } from "../constants/user.list.constant"
import {
	MusicUserAdminDeleteDoc,
	MusicUserAdminGetDoc,
	MusicUserAdminListDoc,
	MusicUserAdminUpdateDoc,
	MusicUserAdminUpdateStatusDoc
} from "../docs/user.admin.doc"
import {
	MusicUserAdminUpdateRequestDto,
	MusicUserAdminUpdateSchema,
	MusicUserAdminUpdateStatusRequestDto,
	MusicUserAdminUpdateStatusSchema,
	MusicUserListQueryRequestDto,
	MusicUserListQuerySchema
} from "../dtos/request/user.request.dto"
import { MusicUserAdminResponseDto } from "../dtos/response/user.response.dto"
import { MusicUserParsePipe } from "../pipes/user.parse.pipe"
import { MusicUserDoc } from "../repository/entities/music-user.entity"
import { MusicUserService } from "../services/user.service"

@ApiTags("music.admin.profile")
@RequireAdminAuth()
@Controller({
	version: "1",
	path: "/profile"
})
export class MusicUserAdminController {
	constructor(private readonly musicUserService: MusicUserService) {}

	@MusicUserAdminListDoc()
	@Get("/list")
	async list(
		@Query(new ZodValidationPipe(MusicUserListQuerySchema))
		query: MusicUserListQueryRequestDto
	): Promise<{
		data: MusicUserAdminResponseDto[]
		_pagination: { total: number; totalPage: number }
	}> {
		const page = query.page ?? 1
		const perPage = query.perPage ?? MUSIC_USER_DEFAULT_PER_PAGE
		const filter: Record<string, any> = {}
		if (query.status) {
			filter.status = query.status
		}
		if (query.search) {
			const regex = new RegExp(escapeRegex(query.search), "i")
			filter.$or = [{ nickname: regex }, { userId: regex }]
		}

		const [docs, total] = await Promise.all([
			this.musicUserService.findAll(filter, {
				paging: { limit: perPage, offset: (page - 1) * perPage },
				order: { createdAt: "desc" }
			}),
			this.musicUserService.getTotal(filter)
		])

		return {
			data: this.musicUserService.mapAdminList(docs),
			_pagination: {
				total,
				totalPage: Math.ceil(total / perPage) || 1
			}
		}
	}

	@MusicUserAdminGetDoc()
	@Get("/get/:userId")
	async get(
		@Param("userId", MusicUserParsePipe) user: MusicUserDoc
	): Promise<{ data: MusicUserAdminResponseDto }> {
		return {
			data: this.musicUserService.mapAdmin(user)
		}
	}

	@MusicUserAdminUpdateDoc()
	@Put("/update/:userId")
	async update(
		@Param("userId", MusicUserParsePipe) user: MusicUserDoc,
		@Body(new ZodValidationPipe(MusicUserAdminUpdateSchema))
		body: MusicUserAdminUpdateRequestDto
	): Promise<{ data: MusicUserAdminResponseDto }> {
		const updated = await this.musicUserService.adminUpdate(user, body)
		return {
			data: this.musicUserService.mapAdmin(updated)
		}
	}

	@MusicUserAdminUpdateStatusDoc()
	@Patch("/status/:userId")
	async updateStatus(
		@Param("userId", MusicUserParsePipe) user: MusicUserDoc,
		@Body(new ZodValidationPipe(MusicUserAdminUpdateStatusSchema))
		body: MusicUserAdminUpdateStatusRequestDto
	): Promise<{ data: MusicUserAdminResponseDto }> {
		const updated = await this.musicUserService.updateStatus(user, body.status)
		return {
			data: this.musicUserService.mapAdmin(updated)
		}
	}

	@MusicUserAdminDeleteDoc()
	@Delete("/delete/:userId")
	async delete(
		@Param("userId", MusicUserParsePipe) user: MusicUserDoc
	): Promise<void> {
		await this.musicUserService.softDelete(user)
	}
}
