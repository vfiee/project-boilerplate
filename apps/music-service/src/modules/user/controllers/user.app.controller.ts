import { ZodValidationPipe } from "@boilerplate/core"
import { IStoragePresignPutResult, StorageService } from "@boilerplate/storage"
import { Body, Controller, Get, Param, Post, Put, Req } from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { Public, RequireAuth } from "../../../common/auth/music-auth.decorator"
import {
	MusicUserAppAvatarPresignDoc,
	MusicUserAppMeDoc,
	MusicUserAppPublicProfileDoc,
	MusicUserAppStatsDoc,
	MusicUserAppUpdateMeDoc,
	MusicUserAppUpdatePreferencesDoc
} from "../docs/user.app.doc"
import {
	MusicUserAvatarPresignRequestDto,
	MusicUserAvatarPresignSchema,
	MusicUserUpdatePreferencesRequestDto,
	MusicUserUpdatePreferencesSchema,
	MusicUserUpdateProfileRequestDto,
	MusicUserUpdateProfileSchema
} from "../dtos/request/user.request.dto"
import {
	MusicUserMeResponseDto,
	MusicUserPublicProfileResponseDto,
	MusicUserStatsResponseDto
} from "../dtos/response/user.response.dto"
import { MusicUserParsePipe } from "../pipes/user.parse.pipe"
import { MusicUserDoc } from "../repository/entities/music-user.entity"
import { MusicUserService } from "../services/user.service"

@ApiTags("music.app.user")
@Controller({
	version: "1",
	path: "/user"
})
export class MusicUserAppController {
	constructor(
		private readonly musicUserService: MusicUserService,
		private readonly storageService: StorageService
	) {}

	@MusicUserAppPublicProfileDoc()
	@Public()
	@Get("/profile/:userId")
	async publicProfile(
		@Param("userId", MusicUserParsePipe) user: MusicUserDoc
	): Promise<{ data: MusicUserPublicProfileResponseDto }> {
		return {
			data: this.musicUserService.mapPublicProfile(user)
		}
	}

	@MusicUserAppMeDoc()
	@RequireAuth()
	@Get("/me")
	async me(@Req() req: any): Promise<{ data: MusicUserMeResponseDto }> {
		const user = await this.musicUserService.getOrCreateByUserId(
			req.user.userId
		)
		return {
			data: this.musicUserService.mapMe(user)
		}
	}

	@MusicUserAppUpdateMeDoc()
	@RequireAuth()
	@Put("/me")
	async updateMe(
		@Req() req: any,
		@Body(new ZodValidationPipe(MusicUserUpdateProfileSchema))
		body: MusicUserUpdateProfileRequestDto
	): Promise<{ data: MusicUserMeResponseDto }> {
		const user = await this.musicUserService.getOrCreateByUserId(
			req.user.userId
		)
		const updated = await this.musicUserService.updateProfile(user, body)
		return {
			data: this.musicUserService.mapMe(updated)
		}
	}

	@MusicUserAppAvatarPresignDoc()
	@RequireAuth()
	@Post("/me/avatar/presign")
	async avatarPresign(
		@Req() req: any,
		@Body(new ZodValidationPipe(MusicUserAvatarPresignSchema))
		body: MusicUserAvatarPresignRequestDto
	): Promise<{ data: IStoragePresignPutResult }> {
		const ext = body.extension ? `.${body.extension.replace(/^\./, "")}` : ""
		const key = `music/avatars/${req.user.userId}/${Date.now()}${ext}`
		const presign = await this.storageService.presignPutItem({
			key,
			size: body.size,
			contentType: body.contentType
		})
		return {
			data: presign
		}
	}

	@MusicUserAppUpdatePreferencesDoc()
	@RequireAuth()
	@Put("/me/preferences")
	async updatePreferences(
		@Req() req: any,
		@Body(new ZodValidationPipe(MusicUserUpdatePreferencesSchema))
		body: MusicUserUpdatePreferencesRequestDto
	): Promise<{ data: MusicUserMeResponseDto }> {
		const user = await this.musicUserService.getOrCreateByUserId(
			req.user.userId
		)
		const updated = await this.musicUserService.updatePreferences(user, body)
		return {
			data: this.musicUserService.mapMe(updated)
		}
	}

	@MusicUserAppStatsDoc()
	@RequireAuth()
	@Get("/me/stats")
	async stats(@Req() req: any): Promise<{ data: MusicUserStatsResponseDto }> {
		const user = await this.musicUserService.getOrCreateByUserId(
			req.user.userId
		)
		return {
			data: this.musicUserService.mapMe(user).stats
		}
	}
}
