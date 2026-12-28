import { MessageService } from "@app/common/message/services/message.service"
import { IRequestApp } from "@app/common/request/interfaces/request.interface"
import { IResponse } from "@app/common/response/interfaces/response.interface"
import { ActivityService } from "@app/modules/activity/services/activity.service"
import {
	AuthSocialAppleProtected,
	AuthSocialGoogleProtected
} from "@app/modules/auth/decorators/auth.social.decorator"
import { AuthLoginRequestDto } from "@app/modules/auth/dtos/request/auth.login.request.dto"
import { AuthSignUpRequestDto } from "@app/modules/auth/dtos/request/auth.sign-up.request.dto"
import { AuthLoginResponseDto } from "@app/modules/auth/dtos/response/auth.login.response.dto"
import { AuthRefreshResponseDto } from "@app/modules/auth/dtos/response/auth.refresh.response.dto"
import {
	IAuthJwtRefreshTokenPayload,
	IAuthSocialApplePayload,
	IAuthSocialGooglePayload
} from "@app/modules/auth/interfaces/auth.interface"
import { ENUM_COUNTRY_STATUS_CODE_ERROR } from "@app/modules/country/enums/country.status-code.enum"
import { CountryService } from "@app/modules/country/services/country.service"
import { ENUM_ROLE_STATUS_CODE_ERROR } from "@app/modules/role/enums/role.status-code.enum"
import { RoleService } from "@app/modules/role/services/role.service"
import { ENUM_SESSION_STATUS_CODE_ERROR } from "@app/modules/session/enums/session.status-code.enum"
import { SessionService } from "@app/modules/session/services/session.service"
import { ENUM_USER_STATUS } from "@app/modules/user/enums/user.enum"
import { ENUM_USER_STATUS_CODE_ERROR } from "@app/modules/user/enums/user.status-code.enum"
import { IUserDoc } from "@app/modules/user/interfaces/user.interface"
import { VerificationService } from "@app/modules/verification/services/verification.service"
import { InjectQueue } from "@nestjs/bullmq"
import {
	BadRequestException,
	Body,
	ConflictException,
	Controller,
	ForbiddenException,
	HttpCode,
	HttpStatus,
	InternalServerErrorException,
	NotFoundException,
	Post,
	Req,
	UnauthorizedException
} from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { Queue } from "bullmq"
import { ClientSession } from "mongoose"
import { ENUM_APP_STATUS_CODE_ERROR } from "src/app/enums/app.status-code.enum"
import { DatabaseService } from "src/common/database/services/database.service"
import { Response } from "src/common/response/decorators/response.decorator"
import {
	AuthJwtPayload,
	AuthJwtRefreshProtected,
	AuthJwtToken
} from "src/modules/auth/decorators/auth.jwt.decorator"
import {
	AuthAdminLoginCredentialDoc,
	AuthAdminLoginSocialAppleDoc,
	AuthAdminLoginSocialGoogleDoc,
	AuthAdminRefreshDoc,
	AuthAdminSignUpDoc
} from "src/modules/auth/docs/auth.admin.doc"
import { AuthService } from "src/modules/auth/services/auth.service"
import { ENUM_SEND_EMAIL_PROCESS } from "src/modules/email/enums/email.enum"
import { ENUM_PASSWORD_HISTORY_TYPE } from "src/modules/password-history/enums/password-history.enum"
import { PasswordHistoryService } from "src/modules/password-history/services/password-history.service"
import { UserDoc } from "src/modules/user/repository/entities/user.entity"
import { UserService } from "src/modules/user/services/user.service"
import { ENUM_WORKER_QUEUES } from "src/worker/enums/worker.enum"

@ApiTags("auth")
@Controller({
	version: "1",
	path: "/auth"
})
export class AuthAdminController {
	constructor(
		private readonly databaseService: DatabaseService,
		@InjectQueue(ENUM_WORKER_QUEUES.EMAIL_QUEUE)
		private readonly emailQueue: Queue,
		private readonly authService: AuthService,
		private readonly userService: UserService,
		private readonly passwordHistoryService: PasswordHistoryService,
		private readonly countryService: CountryService,
		private readonly roleService: RoleService,
		private readonly verificationService: VerificationService,
		private readonly sessionService: SessionService,
		private readonly activityService: ActivityService,
		private readonly messageService: MessageService
	) {}

	@AuthAdminRefreshDoc()
	@Response("auth.refresh")
	@AuthJwtRefreshProtected()
	@HttpCode(HttpStatus.OK)
	@Post("/refresh")
	async refresh(
		@AuthJwtToken() refreshToken: string,
		@AuthJwtPayload<IAuthJwtRefreshTokenPayload>()
		{ user: userFromPayload, session }: IAuthJwtRefreshTokenPayload
	): Promise<IResponse<AuthRefreshResponseDto>> {
		const checkActive = await this.sessionService.findLoginSession(session)
		if (!checkActive) {
			throw new UnauthorizedException({
				statusCode: ENUM_SESSION_STATUS_CODE_ERROR.NOT_FOUND,
				message: "session.error.notFound"
			})
		}

		const user: IUserDoc =
			await this.userService.findOneActiveById(userFromPayload)
		const token = this.authService.refreshToken(user, refreshToken)

		return {
			data: token
		}
	}

	@AuthAdminLoginCredentialDoc()
	@Response("auth.loginWithCredential")
	@HttpCode(HttpStatus.OK)
	@Post("/login/credential")
	async loginWithCredential(
		@Body() { email, password }: AuthLoginRequestDto,
		@Req() request: IRequestApp
	): Promise<IResponse<AuthLoginResponseDto>> {
		let user: UserDoc = await this.userService.findOneByEmail(email)
		if (!user) {
			throw new NotFoundException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.NOT_FOUND,
				message: "user.error.notFound"
			})
		}

		const passwordAttempt: boolean = this.authService.getPasswordAttempt()
		const passwordMaxAttempt: number = this.authService.getPasswordMaxAttempt()
		if (passwordAttempt && user.passwordAttempt >= passwordMaxAttempt) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.PASSWORD_ATTEMPT_MAX,
				message: "auth.error.passwordAttemptMax"
			})
		}

		const validate: boolean = this.authService.validateUser(
			password,
			user.password
		)
		if (!validate) {
			user = await this.userService.increasePasswordAttempt(user)

			throw new BadRequestException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.PASSWORD_NOT_MATCH,
				message: "auth.error.passwordNotMatch",
				data: {
					attempt: user.passwordAttempt
				}
			})
		} else if (user.status !== ENUM_USER_STATUS.ACTIVE) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "user.error.inactive"
			})
		}

		const userWithRole: IUserDoc = await this.userService.join(user)
		if (!userWithRole.role.isActive) {
			throw new ForbiddenException({
				statusCode: ENUM_ROLE_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "role.error.inactive"
			})
		}
		// else if (userWithRole.verification.email !== true) {
		// 	throw new ForbiddenException({
		// 		statusCode: ENUM_USER_STATUS_CODE_ERROR.EMAIL_NOT_VERIFIED,
		// 		message: "user.error.emailNotVerified"
		// 	})
		// }

		await this.userService.resetPasswordAttempt(user)

		const checkPasswordExpired: boolean = this.authService.checkPasswordExpired(
			user.passwordExpired
		)
		if (checkPasswordExpired) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.PASSWORD_EXPIRED,
				message: "auth.error.passwordExpired"
			})
		}

		const databaseSession: ClientSession =
			await this.databaseService.createTransaction()

		try {
			const session = await this.sessionService.create(
				request,
				{
					user: user._id
				},
				{ session: databaseSession }
			)

			await this.sessionService.setLoginSession(userWithRole, session)

			const token = this.authService.createToken(userWithRole, session._id)

			await this.databaseService.commitTransaction(databaseSession)

			return {
				data: token
			}
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(databaseSession)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}
	}

	@AuthAdminLoginSocialGoogleDoc()
	@Response("auth.loginWithSocialGoogle")
	@AuthSocialGoogleProtected()
	@Post("/login/social/google")
	async loginWithGoogle(
		@AuthJwtPayload<IAuthSocialGooglePayload>("email")
		email: string,
		@Req() request: IRequestApp
	): Promise<IResponse<AuthLoginResponseDto>> {
		const user: UserDoc = await this.userService.findOneByEmail(email)
		if (!user) {
			throw new NotFoundException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.NOT_FOUND,
				message: "user.error.notFound"
			})
		} else if (user.status !== ENUM_USER_STATUS.ACTIVE) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "user.error.inactive"
			})
		}

		const userWithRole: IUserDoc = await this.userService.join(user)
		if (!userWithRole.role.isActive) {
			throw new ForbiddenException({
				statusCode: ENUM_ROLE_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "role.error.inactive"
			})
		} else if (userWithRole.verification.email !== true) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.EMAIL_NOT_VERIFIED,
				message: "user.error.emailNotVerified"
			})
		}

		await this.userService.resetPasswordAttempt(user)

		const checkPasswordExpired: boolean = this.authService.checkPasswordExpired(
			user.passwordExpired
		)
		if (checkPasswordExpired) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.PASSWORD_EXPIRED,
				message: "auth.error.passwordExpired"
			})
		}

		const databaseSession: ClientSession =
			await this.databaseService.createTransaction()

		try {
			const session = await this.sessionService.create(
				request,
				{
					user: user._id
				},
				{ session: databaseSession }
			)

			await this.sessionService.setLoginSession(userWithRole, session)

			await this.databaseService.commitTransaction(databaseSession)

			const token = this.authService.createToken(userWithRole, session._id)

			return {
				data: token
			}
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(databaseSession)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}
	}

	@AuthAdminLoginSocialAppleDoc()
	@Response("user.loginWithSocialApple")
	@AuthSocialAppleProtected()
	@Post("/login/social/apple")
	async loginWithApple(
		@AuthJwtPayload<IAuthSocialApplePayload>("email")
		email: string,
		@Req() request: IRequestApp
	): Promise<IResponse<AuthLoginResponseDto>> {
		const user: UserDoc = await this.userService.findOneByEmail(email)
		if (!user) {
			throw new NotFoundException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.NOT_FOUND,
				message: "user.error.notFound"
			})
		} else if (user.status !== ENUM_USER_STATUS.ACTIVE) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "user.error.inactive"
			})
		}

		const userWithRole: IUserDoc = await this.userService.join(user)
		if (!userWithRole.role.isActive) {
			throw new ForbiddenException({
				statusCode: ENUM_ROLE_STATUS_CODE_ERROR.INACTIVE_FORBIDDEN,
				message: "role.error.inactive"
			})
		} else if (userWithRole.verification.email !== true) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.EMAIL_NOT_VERIFIED,
				message: "user.error.emailNotVerified"
			})
		}

		await this.userService.resetPasswordAttempt(user)

		const checkPasswordExpired: boolean = this.authService.checkPasswordExpired(
			user.passwordExpired
		)
		if (checkPasswordExpired) {
			throw new ForbiddenException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.PASSWORD_EXPIRED,
				message: "auth.error.passwordExpired"
			})
		}

		const databaseSession: ClientSession =
			await this.databaseService.createTransaction()

		try {
			const session = await this.sessionService.create(
				request,
				{
					user: user._id
				},
				{ session: databaseSession }
			)
			await this.sessionService.setLoginSession(userWithRole, session)

			await this.databaseService.commitTransaction(databaseSession)

			const token = this.authService.createToken(userWithRole, session._id)

			return {
				data: token
			}
		} catch (err: unknown) {
			await this.databaseService.abortTransaction(databaseSession)

			throw new InternalServerErrorException({
				statusCode: ENUM_APP_STATUS_CODE_ERROR.UNKNOWN,
				message: "http.serverError.internalServerError",
				_error: err
			})
		}
	}

	@AuthAdminSignUpDoc()
	@Response("auth.signUp")
	@Post("/sign-up")
	async signUp(
		@Body()
		{ email, name, password: passwordString, country }: AuthSignUpRequestDto
	): Promise<void> {
		const promises: Promise<any>[] = [
			this.roleService.findOneByName("individual"),
			this.userService.existByEmail(email, { withDeleted: true }),
			this.countryService.findOneById(country)
		]

		const [role, emailExist, checkCountry] = await Promise.all(promises)

		if (!role) {
			throw new NotFoundException({
				statusCode: ENUM_ROLE_STATUS_CODE_ERROR.NOT_FOUND,
				message: "role.error.notFound"
			})
		} else if (!checkCountry) {
			throw new NotFoundException({
				statusCode: ENUM_COUNTRY_STATUS_CODE_ERROR.NOT_FOUND,
				message: "country.error.notFound"
			})
		} else if (emailExist) {
			throw new ConflictException({
				statusCode: ENUM_USER_STATUS_CODE_ERROR.EMAIL_EXIST,
				message: "user.error.emailExist"
			})
		}

		const password = this.authService.createPassword(passwordString)

		const session: ClientSession =
			await this.databaseService.createTransaction()

		try {
			const user = await this.userService.signUp(
				role._id,
				{
					email,
					name,
					password: passwordString,
					country
				},
				password,
				{ session }
			)

			const verification = await this.verificationService.createEmailByUser(
				user,
				{
					session
				}
			)

			await this.passwordHistoryService.createByUser(
				user,
				{
					type: ENUM_PASSWORD_HISTORY_TYPE.SIGN_UP
				},
				{ session }
			)

			await this.activityService.createByUser(
				user,
				{
					description: this.messageService.setMessage("activity.user.signUp")
				},
				{ session }
			)

			await Promise.all([
				this.emailQueue.add(
					ENUM_SEND_EMAIL_PROCESS.WELCOME,
					{
						send: { email, name }
					},
					{
						debounce: {
							id: `${ENUM_SEND_EMAIL_PROCESS.WELCOME}-${user._id}`,
							ttl: 1000
						}
					}
				),
				this.emailQueue.add(
					ENUM_SEND_EMAIL_PROCESS.VERIFICATION,
					{
						send: { email, name },
						data: {
							otp: verification.otp,
							expiredAt: verification.expiredDate,
							reference: verification.reference
						}
					},
					{
						debounce: {
							id: `${ENUM_SEND_EMAIL_PROCESS.VERIFICATION}-${user._id}`,
							ttl: 1000
						}
					}
				)
			])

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
}
