import { StoragePresignResponseDto, StorageService } from "@boilerplate/storage"
import { UserSharedUploadPhotoProfileDoc } from "@app/modules/user/docs/user.shared.doc"
import { UserUpdateClaimUsernameRequestDto } from "@app/modules/user/dtos/request/user.update-claim-username.dto"
import { UserUpdateMobileNumberRequestDto } from "@app/modules/user/dtos/request/user.update-mobile-number.request.dto"
import { UserUpdateProfileRequestDto } from "@app/modules/user/dtos/request/user.update-profile.dto"
import { UserUploadPhotoProfileRequestDto } from "@app/modules/user/dtos/request/user.upload-photo.request.dto"
import { InjectQueue } from "@nestjs/bullmq"
import {
	BadRequestException,
	Body,
	ConflictException,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	InternalServerErrorException,
	Post,
	Put
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { Queue } from "bullmq"
import { ClientSession } from "mongoose"
import { ENUM_APP_STATUS_CODE_ERROR } from "src/app/enums/app.status-code.enum"
import { DatabaseService } from "@boilerplate/database"
import { MessageService } from "@boilerplate/core"
import { Response } from "@boilerplate/core"
import { IResponse } from "@boilerplate/core"
import { ActivityService } from "src/modules/activity/services/activity.service"
import {
	AuthJwtAccessProtected,
	AuthJwtPayload
} from "src/modules/auth/decorators/auth.jwt.decorator"
import { IAuthJwtAccessTokenPayload } from "src/modules/auth/interfaces/auth.interface"
import { AuthService } from "src/modules/auth/services/auth.service"
import { RoleService } from "src/modules/role/services/role.service"
import { SessionService } from "src/modules/session/services/session.service"
import {
	UserAdminDeleteDoc,
	UserAdminProfileDoc,
	UserAdminUpdateMobileNumberDoc,
	UserAdminUpdateProfileDoc,
	UserAdminUpdateUsernameDoc
} from "src/modules/user/docs/user.admin.doc"
import { UserProfileResponseDto } from "src/modules/user/dtos/response/user.profile.response.dto"
import { ENUM_USER_STATUS_CODE_ERROR } from "src/modules/user/enums/user.status-code.enum"
import { IUserDoc } from "src/modules/user/interfaces/user.interface"
import {
	UserActiveParsePipe,
	UserParsePipe
} from "src/modules/user/pipes/user.parse.pipe"
import { UserDoc } from "src/modules/user/repository/entities/user.entity"
import { UserService } from "src/modules/user/services/user.service"
import { ENUM_WORKER_QUEUES } from "src/worker/enums/worker.enum"

@ApiTags("user")
@Controller({
	version: "1",
	path: "/user"
})
export class UserAdminController {
	constructor(
		private readonly databaseService: DatabaseService,
		@InjectQueue(ENUM_WORKER_QUEUES.EMAIL_QUEUE)
		_emailQueue: Queue,
		_roleService: RoleService,
		_authService: AuthService,
		private readonly userService: UserService,
		private readonly activityService: ActivityService,
		private readonly messageService: MessageService,
		private readonly sessionService: SessionService,
		private readonly storageService: StorageService
	) {}

	@UserAdminProfileDoc()
	@Response("user.profile")
	@AuthJwtAccessProtected()
	@Get("/profile")
	async profile(
		@AuthJwtPayload<IAuthJwtAccessTokenPayload>("user", UserActiveParsePipe)
		user: IUserDoc
	): Promise<IResponse<UserProfileResponseDto>> {
		const mapped: UserProfileResponseDto = this.userService.mapProfile(user)
		return { data: mapped }
	}

	@UserAdminUpdateProfileDoc()
	@Response("user.updateProfile")
	@AuthJwtAccessProtected()
	@Put("/profile/update")
	async updateProfile(
		@AuthJwtPayload<IAuthJwtAccessTokenPayload>("user", UserParsePipe)
		user: UserDoc,
		@Body()
		{ country, ...body }: UserUpdateProfileRequestDto
	): Promise<void> {
		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.updateProfile(
				user,
				{ country, ...body },
				{ session }
			)

			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage(
						"activity.user.updateProfile"
					)
				},
				{ session }
			)

			await this.databaseService.commitTransaction(session)
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(session)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}

		return
	}

	@UserAdminUpdateMobileNumberDoc()
	@Response("user.updateMobileNumber")
	@AuthJwtAccessProtected()
	@Put("/update/mobile-number")
	async updateMobileNumber(
		@AuthJwtPayload("user", UserParsePipe) user: UserDoc,
		@Body()
		{ number, countryCode }: UserUpdateMobileNumberRequestDto
	): Promise<void> {
		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.updateMobileNumber(
				user,
				{ number, countryCode },
				{ session }
			)
			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage(
						"activity.user.updateMobileNumber"
					)
				},
				{ session }
			)

			await this.databaseService.commitTransaction(session)
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(session)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}

		return
	}

	@UserAdminUpdateUsernameDoc()
	@Response("user.updateClaimUsername")
	@AuthJwtAccessProtected()
	@Put("/update/claim-username")
	async updateUsername(
		@AuthJwtPayload("user", UserParsePipe) user: UserDoc,
		@Body()
		{ username }: UserUpdateClaimUsernameRequestDto
	): Promise<void> {
		const checkUsername = this.userService.checkUsernamePattern(username)
		if (checkUsername) {
			throw new BadRequestException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.USERNAME_NOT_ALLOWED,
				message: "user.error.usernameNotAllowed"
			})
		}

		const checkBadWord = await this.userService.checkUsernameBadWord(username)
		if (checkBadWord) {
			throw new BadRequestException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.USERNAME_CONTAIN_BAD_WORD,
				message: "user.error.usernameContainBadWord"
			})
		}

		const exist = await this.userService.existByUsername(username)
		if (exist) {
			throw new ConflictException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.USERNAME_EXIST,
				message: "user.error.usernameExist"
			})
		}

		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.updateClaimUsername(
				user,
				{ username },
				{ session }
			)

			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage(
						"activity.user.updateClaimUsername"
					)
				},
				{ session }
			)

			await this.databaseService.commitTransaction(session)
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(session)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}

		return
	}

	@UserAdminDeleteDoc()
	@Response("user.delete")
	@AuthJwtAccessProtected()
	@Delete("/delete")
	async delete(
		@AuthJwtPayload("user", UserParsePipe) user: UserDoc
	): Promise<void> {
		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.softDelete(user, {
				session,
				actionBy: user._id
			})

			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage("activity.delete")
				},
				{ session }
			)

			await this.sessionService.updateManyRevokeByUser(user._id, {
				session
			})

			await this.databaseService.commitTransaction(session)
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(session)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}

		return
	}

	@UserSharedUploadPhotoProfileDoc()
	@Response("user.uploadPhotoProfile")
	@AuthJwtAccessProtected()
	@HttpCode(HttpStatus.OK)
	@Post("/upload/photo-profile")
	async uploadPhotoProfile(
		@AuthJwtPayload<IAuthJwtAccessTokenPayload>("user", UserParsePipe)
		user: UserDoc,
		@Body() { mime, size }: UserUploadPhotoProfileRequestDto
	): Promise<IResponse<StoragePresignResponseDto>> {
		const randomFilename: string = this.userService.createRandomFilenamePhoto(
			user._id,
			{
				mime,
				size
			}
		)

		const presign: StoragePresignResponseDto =
			await this.storageService.presignPutItem({
				key: randomFilename,
				size,
				contentType: mime
			})

		return {
			data: presign
		}
	}
}
