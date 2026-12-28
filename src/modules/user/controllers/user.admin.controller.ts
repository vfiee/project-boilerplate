import { ENUM_FILE_MIME_IMAGE } from "@app/common/file/enums/file.enum"
import { IFile } from "@app/common/file/interfaces/file.interface"
import { FileRequiredPipe } from "@app/common/file/pipes/file.required.pipe"
import { FileTypePipe } from "@app/common/file/pipes/file.type.pipe"
import { AwsS3PresignResponseDto } from "@app/modules/aws/dtos/response/aws.s3-presign.response.dto"
import { AwsS3Service } from "@app/modules/aws/services/aws.s3.service"
import { UserSharedUploadPhotoProfileDoc } from "@app/modules/user/docs/user.shared.doc"
import { UserCheckMobileNumberRequestDto } from "@app/modules/user/dtos/request/user.check-mobile-number.dto"
import {
	UserCheckEmailRequestDto,
	UserCheckUsernameRequestDto
} from "@app/modules/user/dtos/request/user.check.request.dto"
import { UserUpdateClaimUsernameRequestDto } from "@app/modules/user/dtos/request/user.update-claim-username.dto"
import { UserUpdateMobileNumberRequestDto } from "@app/modules/user/dtos/request/user.update-mobile-number.request.dto"
import { UserUpdateProfileRequestDto } from "@app/modules/user/dtos/request/user.update-profile.dto"
import { UserUploadPhotoProfileRequestDto } from "@app/modules/user/dtos/request/user.upload-photo.request.dto"
import {
	UserCheckResponseDto,
	UserCheckUsernameResponseDto
} from "@app/modules/user/dtos/response/user.check.response.dto"
import { UserUploadAvatarResponseDto } from "@app/modules/user/dtos/response/user.upload.response.dto"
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
	NotFoundException,
	Param,
	Patch,
	Post,
	Put,
	UploadedFile
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { Queue } from "bullmq"
import { ClientSession } from "mongoose"
import { ENUM_APP_STATUS_CODE_ERROR } from "src/app/enums/app.status-code.enum"
import { DatabaseService } from "src/common/database/services/database.service"
import { MessageService } from "src/common/message/services/message.service"
import {
	PaginationQuery,
	PaginationQueryFilterEqual,
	PaginationQueryFilterInEnum
} from "src/common/pagination/decorators/pagination.decorator"
import { PaginationListDto } from "src/common/pagination/dtos/pagination.list.dto"
import { PaginationService } from "src/common/pagination/services/pagination.service"
import { RequestRequiredPipe } from "src/common/request/pipes/request.required.pipe"
import {
	Response,
	ResponsePaging
} from "src/common/response/decorators/response.decorator"
import {
	IResponse,
	IResponsePaging
} from "src/common/response/interfaces/response.interface"
import { ActivityService } from "src/modules/activity/services/activity.service"
import {
	AuthJwtAccessProtected,
	AuthJwtPayload
} from "src/modules/auth/decorators/auth.jwt.decorator"
import { IAuthJwtAccessTokenPayload } from "src/modules/auth/interfaces/auth.interface"
import { AuthService } from "src/modules/auth/services/auth.service"
import { ENUM_COUNTRY_STATUS_CODE_ERROR } from "src/modules/country/enums/country.status-code.enum"
import { CountryService } from "src/modules/country/services/country.service"
import { PasswordHistoryService } from "src/modules/password-history/services/password-history.service"
import { ENUM_POLICY_ROLE_TYPE } from "src/modules/policy/enums/policy.enum"
import { RoleService } from "src/modules/role/services/role.service"
import { SessionService } from "src/modules/session/services/session.service"
import {
	USER_DEFAULT_AVAILABLE_SEARCH,
	USER_DEFAULT_POLICY_ROLE_TYPE,
	USER_DEFAULT_STATUS
} from "src/modules/user/constants/user.list.constant"
import {
	UserAdminCheckEmailDoc,
	UserAdminCheckMobileNumberDoc,
	UserAdminCheckUsernameDoc,
	UserAdminDeleteDoc,
	UserAdminDetailDoc,
	UserAdminListDoc,
	UserAdminProfileDoc,
	UserAdminUpdateMobileNumberDoc,
	UserAdminUpdateProfileDoc,
	UserAdminUpdateStatusDoc,
	UserAdminUpdateUsernameDoc,
	UserAdminUploadAvatarDoc
} from "src/modules/user/docs/user.admin.doc"
import { UserUpdateStatusRequestDto } from "src/modules/user/dtos/request/user.update-status.request.dto"
import { UserListResponseDto } from "src/modules/user/dtos/response/user.list.response.dto"
import { UserProfileResponseDto } from "src/modules/user/dtos/response/user.profile.response.dto"
import { ENUM_USER_STATUS } from "src/modules/user/enums/user.enum"
import { ENUM_USER_STATUS_CODE_ERROR } from "src/modules/user/enums/user.status-code.enum"
import {
	IUserDoc,
	IUserEntity
} from "src/modules/user/interfaces/user.interface"
import {
	UserActiveParsePipe,
	UserParsePipe
} from "src/modules/user/pipes/user.parse.pipe"
import { UserDoc } from "src/modules/user/repository/entities/user.entity"
import { UserService } from "src/modules/user/services/user.service"
import { VerificationService } from "src/modules/verification/services/verification.service"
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
		private readonly emailQueue: Queue,
		private readonly paginationService: PaginationService,
		private readonly roleService: RoleService,
		private readonly authService: AuthService,
		private readonly userService: UserService,
		private readonly countryService: CountryService,
		private readonly awsS3Service: AwsS3Service,
		private readonly passwordHistoryService: PasswordHistoryService,
		private readonly activityService: ActivityService,
		private readonly messageService: MessageService,
		private readonly verificationService: VerificationService,
		private readonly sessionService: SessionService
	) {}

	@UserAdminListDoc()
	@ResponsePaging("user.list")
	@AuthJwtAccessProtected()
	@Get("/list")
	async list(
		@PaginationQuery({ availableSearch: USER_DEFAULT_AVAILABLE_SEARCH })
		{ _search, _limit, _offset, _order }: PaginationListDto,
		@PaginationQueryFilterInEnum(
			"status",
			USER_DEFAULT_STATUS,
			ENUM_USER_STATUS
		)
		status: Record<string, any>,
		@PaginationQueryFilterInEnum(
			"role.type",
			USER_DEFAULT_POLICY_ROLE_TYPE,
			ENUM_POLICY_ROLE_TYPE,
			{
				queryField: "roleType"
			}
		)
		roleType: Record<string, any>,
		@PaginationQueryFilterEqual("country._id", {
			queryField: "country"
		})
		country: Record<string, any>
	): Promise<IResponsePaging<UserListResponseDto>> {
		const find: Record<string, any> = {
			..._search,
			...status,
			...roleType,
			...country
		}

		const users: IUserEntity[] =
			await this.userService.findAllWithRoleAndCountry(find, {
				paging: {
					limit: _limit,
					offset: _offset
				},
				order: _order
			})
		const total: number =
			await this.userService.getTotalWithRoleAndCountry(find)
		const totalPage: number = this.paginationService.totalPage(total, _limit)

		const mapped = this.userService.mapList(users)

		return {
			_pagination: { total, totalPage },
			data: mapped
		}
	}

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

	@UserAdminDetailDoc()
	@Response("user.detail")
	@AuthJwtAccessProtected()
	@Get("/detail/:user")
	async get(
		@Param("user", RequestRequiredPipe, UserParsePipe) user: UserDoc
	): Promise<IResponse<UserProfileResponseDto>> {
		const userWithRole: IUserDoc = await this.userService.join(user)
		const mapped: UserProfileResponseDto =
			this.userService.mapProfile(userWithRole)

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
		const checkCountry = this.countryService.findOneById(country)
		if (!checkCountry) {
			throw new NotFoundException({
				statusCode: ENUM_COUNTRY_STATUS_CODE_ERROR.NOT_FOUND,
				message: "country.error.notFound"
			})
		}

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

	@UserAdminUpdateStatusDoc()
	@Response("user.updateStatus")
	@AuthJwtAccessProtected()
	@Patch("/update/:user/status")
	async updateStatus(
		@Param("user", RequestRequiredPipe, UserParsePipe)
		user: UserDoc,
		@Body() { status }: UserUpdateStatusRequestDto
	): Promise<IResponse<void>> {
		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.updateStatus(user, { status }, { session })

			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage(
						`activity.user.${status.toLowerCase()}ByAdmin`
					)
				},
				{ session }
			)

			await this.databaseService.commitTransaction(session)

			return {
				_metadata: {
					customProperty: {
						messageProperties: {
							status: status.toLowerCase()
						}
					}
				}
			}
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(session)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}
	}

	@UserAdminUpdateMobileNumberDoc()
	@Response("user.updateMobileNumber")
	@AuthJwtAccessProtected()
	@Put("/update/mobile-number")
	async updateMobileNumber(
		@AuthJwtPayload("user", UserParsePipe) user: UserDoc,
		@Body()
		{ number, country }: UserUpdateMobileNumberRequestDto
	): Promise<void> {
		const checkCountry = await this.countryService.findOneById(country)
		if (!checkCountry) {
			throw new NotFoundException({
				statusCode: ENUM_COUNTRY_STATUS_CODE_ERROR.NOT_FOUND,
				message: "country.error.notFound"
			})
		}

		const checkValidMobileNumber = this.userService.checkMobileNumber(
			number,
			checkCountry
		)
		if (!checkValidMobileNumber) {
			throw new BadRequestException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.MOBILE_NUMBER_INVALID,
				message: "user.error.mobileNumberInvalid"
			})
		}

		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			await this.userService.updateMobileNumber(
				user,
				{ number, country },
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

	@UserAdminUploadAvatarDoc()
	@Response("user.upload")
	@AuthJwtAccessProtected()
	@Post("/upload/avatar")
	async upload(
		@UploadedFile(
			new FileRequiredPipe(),
			new FileTypePipe(Object.values(ENUM_FILE_MIME_IMAGE))
		)
		file: IFile
	): Promise<IResponse<UserUploadAvatarResponseDto>> {
		const url = this.userService.upload(file)
		return {
			data: { url }
		}
	}

	@UserAdminCheckMobileNumberDoc()
	@Response("user.checkMobileNumber")
	@HttpCode(HttpStatus.OK)
	@Post("/check/mobile-number")
	async checkMobileNumber(
		@Body() { number }: UserCheckMobileNumberRequestDto
	): Promise<IResponse<UserCheckResponseDto>> {
		const user = await this.userService.findOneByMobileNumber(number)
		const mapped = user ? this.userService.mapCensor(user) : undefined

		return {
			data: {
				exist: !!user,
				user: mapped
			}
		}
	}

	@UserAdminCheckUsernameDoc()
	@Response("user.checkUsername")
	@HttpCode(HttpStatus.OK)
	@Post("/check/username")
	async checkUsername(
		@Body() { username }: UserCheckUsernameRequestDto
	): Promise<IResponse<UserCheckUsernameResponseDto>> {
		const checkUsername = this.userService.checkUsernamePattern(username)
		const checkBadWord = await this.userService.checkUsernameBadWord(username)

		const user = await this.userService.findOneByUsername(username)
		const mapped = user ? this.userService.mapCensor(user) : undefined

		return {
			data: {
				badWord: checkBadWord,
				exist: !!user,
				pattern: checkUsername,
				user: mapped
			}
		}
	}

	@UserAdminCheckEmailDoc()
	@Response("user.checkEmail")
	@HttpCode(HttpStatus.OK)
	@Post("/check/email")
	async checkEmail(
		@Body() { email }: UserCheckEmailRequestDto
	): Promise<IResponse<UserCheckResponseDto>> {
		const user = await this.userService.findOneByEmail(email)
		const mapped = user ? this.userService.mapCensor(user) : undefined

		return {
			data: { exist: !!user, user: mapped }
		}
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
	): Promise<IResponse<AwsS3PresignResponseDto>> {
		const randomFilename: string = this.userService.createRandomFilenamePhoto(
			user._id,
			{
				mime,
				size
			}
		)

		const aws: AwsS3PresignResponseDto = await this.awsS3Service.presignPutItem(
			randomFilename,
			size,
			{
				forceUpdate: true
			}
		)

		return {
			data: aws
		}
	}
}
