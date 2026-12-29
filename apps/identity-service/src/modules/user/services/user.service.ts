import { IFile } from "@boilerplate/core"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { plainToInstance } from "class-transformer"
import { Document, PipelineStage, Types } from "mongoose"
import { DatabaseHelperQueryContain } from "@boilerplate/database"
import {
	IDatabaseAggregateOptions,
	IDatabaseCreateOptions,
	IDatabaseDeleteManyOptions,
	IDatabaseExistsOptions,
	IDatabaseFindAllAggregateOptions,
	IDatabaseFindAllOptions,
	IDatabaseFindOneOptions,
	IDatabaseGetTotalOptions,
	IDatabaseSaveOptions,
	IDatabaseSoftDeleteOptions,
	IDatabaseUpdateOptions
} from "@boilerplate/database"
import { HelperDateService } from "@boilerplate/core"
import { HelperStringService } from "@boilerplate/core"
import { AuthSignUpRequestDto } from "src/modules/auth/dtos/request/auth.sign-up.request.dto"
import { IAuthPassword } from "src/modules/auth/interfaces/auth.interface"
import { StorageFileDto } from "@boilerplate/storage"
import { RoleTableName } from "src/modules/role/repository/entities/role.entity"
import { UserCreateRequestDto } from "src/modules/user/dtos/request/user.create.request.dto"
import { UserUpdateClaimUsernameRequestDto } from "src/modules/user/dtos/request/user.update-claim-username.dto"
import { UserUpdateMobileNumberRequestDto } from "src/modules/user/dtos/request/user.update-mobile-number.request.dto"
import { UserUpdatePasswordAttemptRequestDto } from "src/modules/user/dtos/request/user.update-password-attempt.request.dto"
import { UserUpdateProfileRequestDto } from "src/modules/user/dtos/request/user.update-profile.dto"
import { UserUpdateStatusRequestDto } from "src/modules/user/dtos/request/user.update-status.request.dto"
import { UserUpdateRequestDto } from "src/modules/user/dtos/request/user.update.request.dto"
import { UserUploadPhotoRequestDto } from "src/modules/user/dtos/request/user.upload-photo.request.dto"
import { UserCensorResponseDto } from "src/modules/user/dtos/response/user.censor.response.dto"
import { UserGetResponseDto } from "src/modules/user/dtos/response/user.get.response.dto"
import { UserListResponseDto } from "src/modules/user/dtos/response/user.list.response.dto"
import { UserProfileResponseDto } from "src/modules/user/dtos/response/user.profile.response.dto"
import { UserShortResponseDto } from "src/modules/user/dtos/response/user.short.response.dto"
import {
	ENUM_USER_REGISTER_SOURCE,
	ENUM_USER_SIGN_UP_FROM,
	ENUM_USER_STATUS
} from "src/modules/user/enums/user.enum"
import {
	IUserDoc,
	IUserEntity
} from "src/modules/user/interfaces/user.interface"
import { IUserService } from "src/modules/user/interfaces/user.service.interface"
import {
	UserDoc,
	UserEntity
} from "src/modules/user/repository/entities/user.entity"
import { UserProfileEntity } from "src/modules/user/repository/entities/user-profile.entity"
import { UserRepository } from "src/modules/user/repository/repositories/user.repository"
import { UserProfileRepository } from "src/modules/user/repository/repositories/user-profile.repository"

@Injectable()
export class UserService implements IUserService {
	private readonly usernamePrefix: string
	private readonly usernamePattern: RegExp
	private readonly uploadPath: string
	private readonly uploadAccessBaseUrl: string

	constructor(
		private readonly userRepository: UserRepository,
		private readonly userProfileRepository: UserProfileRepository,
		private readonly helperDateService: HelperDateService,
		private readonly configService: ConfigService,
		private readonly helperStringService: HelperStringService
	) {
		this.usernamePrefix = this.configService.get<string>("user.usernamePrefix")
		this.usernamePattern = this.configService.get<RegExp>(
			"user.usernamePattern"
		)
		this.uploadPath = this.configService.get<string>("user.uploadPath")
		this.uploadAccessBaseUrl = this.configService.get<string>(
			"user.uploadAccessBaseUrl"
		)
	}

	async findAll(
		find?: Record<string, any>,
		options?: IDatabaseFindAllOptions
	): Promise<UserDoc[]> {
		return this.userRepository.findAll<UserDoc>(find, options)
	}

	async getTotal(
		find?: Record<string, any>,
		options?: IDatabaseGetTotalOptions
	): Promise<number> {
		return this.userRepository.getTotal(find, options)
	}

	createRawQueryFindAllWithRoleAndCountry(
		find?: Record<string, any>
	): PipelineStage[] {
		return [
			{
				$lookup: {
					from: RoleTableName,
					as: "roles",
					foreignField: "_id",
					localField: "roles"
				}
			},
			{
				$match: find
			}
		]
	}

	async findAllWithRoleAndCountry(
		find?: Record<string, any>,
		options?: IDatabaseFindAllAggregateOptions
	): Promise<IUserEntity[]> {
		const pipeline: PipelineStage[] =
			this.createRawQueryFindAllWithRoleAndCountry(find)

		return this.userRepository.findAllAggregate<IUserEntity>(pipeline, options)
	}

	async getTotalWithRoleAndCountry(
		find?: Record<string, any>,
		options?: IDatabaseAggregateOptions
	): Promise<number> {
		const pipeline: PipelineStage[] =
			this.createRawQueryFindAllWithRoleAndCountry(find)

		return this.userRepository.getTotalAggregate(pipeline, options)
	}

	async findOneById(
		_id: string,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOneById<UserDoc>(_id, options)
	}

	async findOne(
		find: Record<string, any>,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOne<UserDoc>(find, options)
	}

	async findOneByEmail(
		email: string,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOne<UserDoc>(
			DatabaseHelperQueryContain("email", email, { fullWord: true }),
			options
		)
	}

	async findOneByUsername(
		username: string,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOne<UserDoc>(
			DatabaseHelperQueryContain("username", username, {
				fullWord: true
			}),
			options
		)
	}

	async findOneByMobileNumberAndCountry(
		country: string,
		mobileNumber: string,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOne<UserDoc>(
			{
				"mobileNumber.number": mobileNumber,
				"mobileNumber.country": country
			},
			options
		)
	}

	async findOneByMobileNumber(
		mobileNumber: string,
		options?: IDatabaseFindOneOptions
	): Promise<UserDoc> {
		return this.userRepository.findOne<UserDoc>(
			{
				"mobileNumber.number": mobileNumber
			},
			options
		)
	}

	async findOneWithRoleAndCountry(
		find?: Record<string, any>,
		options?: IDatabaseFindOneOptions
	): Promise<IUserDoc> {
		return this.userRepository.findOne<IUserDoc>(find, {
			...options,
			join: true
		})
	}

	async findOneWithRoleAndCountryById(
		_id: string,
		options?: IDatabaseFindOneOptions
	): Promise<IUserDoc> {
		return this.userRepository.findOneById<IUserDoc>(_id, {
			...options,
			join: true
		})
	}

	async findAllActiveWithRoleAndCountry(
		find?: Record<string, any>,
		options?: IDatabaseFindAllOptions
	): Promise<IUserDoc[]> {
		return this.userRepository.findAll<IUserDoc>(
			{ ...find, status: ENUM_USER_STATUS.ACTIVE },
			{
				...options,
				join: this.userRepository._joinActive
			}
		)
	}

	async getTotalActive(
		find?: Record<string, any>,
		options?: IDatabaseGetTotalOptions
	): Promise<number> {
		return this.userRepository.getTotal(
			{ ...find, status: ENUM_USER_STATUS.ACTIVE },
			{
				...options,
				join: this.userRepository._joinActive
			}
		)
	}

	async findOneActiveById(
		_id: string,
		options?: IDatabaseFindOneOptions
	): Promise<IUserDoc> {
		return this.userRepository.findOne<IUserDoc>(
			{ _id, status: ENUM_USER_STATUS.ACTIVE },
			{
				...options,
				join: this.userRepository._joinActive
			}
		)
	}

	async findOneActiveByEmail(
		email: string,
		options?: IDatabaseFindOneOptions
	): Promise<IUserDoc> {
		return this.userRepository.findOne<IUserDoc>(
			{
				...DatabaseHelperQueryContain("email", email, {
					fullWord: true
				}),
				status: ENUM_USER_STATUS.ACTIVE
			},
			{
				...options,
				join: this.userRepository._joinActive
			}
		)
	}

	async findOneActiveByMobileNumber(
		country: string,
		mobileNumber: string,
		options?: IDatabaseFindOneOptions
	): Promise<IUserDoc> {
		return this.userRepository.findOne<IUserDoc>(
			{
				"mobileNumber.number": mobileNumber,
				"mobileNumber.country": country,
				status: ENUM_USER_STATUS.ACTIVE
			},
			{
				...options,
				join: this.userRepository._joinActive
			}
		)
	}

	async create(
		{ email, name, roles, country, gender }: UserCreateRequestDto,
		{ passwordExpired, passwordHash, salt, passwordCreated }: IAuthPassword,
		signUpFrom: ENUM_USER_SIGN_UP_FROM,
		options?: IDatabaseCreateOptions
	): Promise<UserDoc> {
		const username = this.createRandomUsername()

		const create: UserEntity = new UserEntity()
		create.name = name
		create.email = email.toLowerCase()
		create.roles = roles
		create.gender = gender
		create.status = ENUM_USER_STATUS.ACTIVE
		create.password = passwordHash
		create.salt = salt
		create.passwordExpired = passwordExpired
		create.passwordCreated = passwordCreated
		create.passwordAttempt = 0
		create.signUpDate = this.helperDateService.create()
		create.signUpFrom = signUpFrom
		create.registerSource =
			signUpFrom === ENUM_USER_SIGN_UP_FROM.ADMIN
				? ENUM_USER_REGISTER_SOURCE.ADMIN
				: ENUM_USER_REGISTER_SOURCE.UNKNOWN
		create.country = country
		create.username = username
		create.verification = {
			email: false,
			mobileNumber: false
		}

		return this.userRepository.create<UserEntity>(create, options)
	}

	async signUp(
		roles: string[] | string,
		{ email, name, country, registerSource }: AuthSignUpRequestDto,
		{ passwordExpired, passwordHash, salt, passwordCreated }: IAuthPassword,
		options?: IDatabaseCreateOptions
	): Promise<UserDoc> {
		const username = this.createRandomUsername()

		const create: UserEntity = new UserEntity()
		create.name = name
		create.email = email.toLowerCase()
		create.roles = Array.isArray(roles) ? roles : [roles]
		create.status = ENUM_USER_STATUS.ACTIVE
		create.password = passwordHash
		create.salt = salt
		create.passwordExpired = passwordExpired
		create.passwordCreated = passwordCreated
		create.passwordAttempt = 0
		create.signUpDate = this.helperDateService.create()
		create.signUpFrom = ENUM_USER_SIGN_UP_FROM.PUBLIC
		create.registerSource = registerSource ?? ENUM_USER_REGISTER_SOURCE.UNKNOWN
		create.country = country
		create.username = username
		create.verification = {
			email: false,
			mobileNumber: false
		}

		return this.userRepository.create<UserEntity>(create, options)
	}

	async existByRole(
		role: string,
		options?: IDatabaseExistsOptions
	): Promise<boolean> {
		return this.userRepository.exists(
			{
				roles: role
			},
			options
		)
	}

	async existByEmail(
		email: string,
		options?: IDatabaseExistsOptions
	): Promise<boolean> {
		return this.userRepository.exists(
			DatabaseHelperQueryContain("email", email, { fullWord: true }),
			options
		)
	}

	async existByUsername(
		username: string,
		options?: IDatabaseExistsOptions
	): Promise<boolean> {
		return this.userRepository.exists(
			DatabaseHelperQueryContain("username", username, {
				fullWord: true
			}),
			options
		)
	}

	async updatePhoto(
		repository: UserDoc,
		photo: StorageFileDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.photo = {
			...photo,
			size: new Types.Decimal128(photo.size.toString())
		}

		return this.userRepository.save(repository, options)
	}

	async updatePassword(
		repository: UserDoc,
		{ passwordHash, passwordExpired, salt, passwordCreated }: IAuthPassword,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.password = passwordHash
		repository.passwordExpired = passwordExpired
		repository.passwordCreated = passwordCreated
		repository.salt = salt
		repository.passwordAttempt = 0

		return this.userRepository.save(repository, options)
	}

	async updateStatus(
		repository: UserDoc,
		{ status }: UserUpdateStatusRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserEntity> {
		repository.status = status

		return this.userRepository.save(repository, options)
	}

	async updatePasswordAttempt(
		repository: UserDoc,
		{ passwordAttempt }: UserUpdatePasswordAttemptRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.passwordAttempt = passwordAttempt

		return this.userRepository.save(repository, options)
	}

	async increasePasswordAttempt(
		repository: UserDoc,
		options?: IDatabaseUpdateOptions
	): Promise<UserDoc> {
		return this.userRepository.updateRaw(
			{ _id: repository._id },
			{
				$inc: { passwordAttempt: 1 }
			},
			options
		)
	}

	async resetPasswordAttempt(
		repository: UserDoc,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.passwordAttempt = 0

		return this.userRepository.save(repository, options)
	}

	async updatePasswordExpired(
		repository: UserDoc,
		passwordExpired: Date,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.passwordExpired = passwordExpired

		return this.userRepository.save(repository, options)
	}

	async update(
		repository: UserDoc,
		{ country, name, roles, gender }: UserUpdateRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.country = country
		repository.name = name
		repository.roles = roles
		repository.gender = gender

		return this.userRepository.save(repository, options)
	}

	async updateMobileNumber(
		repository: UserDoc,
		{ countryCode, number }: UserUpdateMobileNumberRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.mobileNumber = {
			countryCode,
			number
		}
		repository.verification.mobileNumber = false
		repository.verification.mobileNumberVerifiedDate = undefined

		return this.userRepository.save(repository, options)
	}

	async updateClaimUsername(
		repository: UserDoc,
		{ username }: UserUpdateClaimUsernameRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.username = username.toLowerCase()

		return this.userRepository.save(repository, options)
	}

	async removeMobileNumber(
		repository: UserDoc,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.mobileNumber = undefined

		return this.userRepository.save(repository, options)
	}

	async softDelete(
		repository: UserDoc,
		options?: IDatabaseSoftDeleteOptions
	): Promise<UserDoc> {
		return this.userRepository.softDelete(repository, options)
	}

	async deleteMany(
		find?: Record<string, any>,
		options?: IDatabaseDeleteManyOptions
	): Promise<boolean> {
		await this.userRepository.deleteMany(find, options)

		return true
	}

	async updateProfile(
		repository: UserDoc,
		{ country, name, gender, avatarUrl }: UserUpdateProfileRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		if (country !== undefined) {
			repository.country = country
		}
		if (name !== undefined) {
			repository.name = name
		}
		if (gender !== undefined) {
			repository.gender = gender
		}

		const saved = await this.userRepository.save(repository, options)

		if (avatarUrl !== undefined) {
			const existingProfile = await this.userProfileRepository.findOne(
				{ userId: repository._id },
				options
			)
			if (existingProfile) {
				existingProfile.avatarKey = avatarUrl
				await this.userProfileRepository.save(existingProfile, options)
			} else {
				const profile = new UserProfileEntity()
				profile.userId = repository._id
				profile.nickname = repository.name
				profile.avatarKey = avatarUrl
				profile.status = repository.status
				profile.tags = []
				await this.userProfileRepository.create(profile, options)
			}
		}

		return saved
	}

	async updateVerificationEmail(
		repository: UserDoc,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.verification.email = true
		repository.verification.emailVerifiedDate = this.helperDateService.create()

		return this.userRepository.save(repository, options)
	}

	async updateVerificationMobileNumber(
		repository: UserDoc,
		options?: IDatabaseSaveOptions
	): Promise<UserDoc> {
		repository.verification.mobileNumber = true
		repository.verification.mobileNumberVerifiedDate =
			this.helperDateService.create()

		return this.userRepository.save(repository, options)
	}

	async join(repository: UserDoc): Promise<IUserDoc> {
		return this.userRepository.join(repository, this.userRepository._join!)
	}

	createRandomFilenamePhoto(
		user: string,
		{ mime }: UserUploadPhotoRequestDto
	): string {
		let path: string = this.uploadPath.replace("{user}", user)
		const randomPath = this.helperStringService.random(10)
		const extension = mime.split("/")[1]

		if (path.startsWith("/")) {
			path = path.replace("/", "")
		}

		return `${path}/${randomPath}.${extension.toLowerCase()}`
	}

	createRandomUsername(): string {
		const suffix = this.helperStringService.random(6)

		return `${this.usernamePrefix}-${suffix}`.toLowerCase()
	}

	checkUsernamePattern(username: string): boolean {
		return !!username.search(this.usernamePattern)
	}

	async checkUsernameBadWord(username: string): Promise<boolean> {
		const filterBadWordModule = await import("bad-words")
		const filterBadWord = new filterBadWordModule.Filter()
		return filterBadWord.isProfane(username)
	}

	async findProfileByUserId(userId: string) {
		return this.userProfileRepository.findOne({ userId })
	}

	mapProfile(
		user: IUserDoc | IUserEntity,
		avatarUrl?: string
	): UserProfileResponseDto {
		const mapped = plainToInstance(
			UserProfileResponseDto,
			user instanceof Document ? user.toObject() : user
		)
		if (avatarUrl !== undefined) {
			mapped.avatarUrl = avatarUrl
		}
		return mapped
	}

	mapCensor(user: UserDoc | UserEntity): UserCensorResponseDto {
		const plainObject = user instanceof Document ? user.toObject() : user
		plainObject.name = this.helperStringService.censor(plainObject.name)

		return plainToInstance(UserCensorResponseDto, plainObject)
	}

	mapList(users: IUserDoc[] | IUserEntity[]): UserListResponseDto[] {
		return plainToInstance(
			UserListResponseDto,
			users.map((u: IUserDoc | IUserEntity) =>
				u instanceof Document ? u.toObject() : u
			)
		)
	}

	mapShort(users: IUserDoc[] | IUserEntity[]): UserShortResponseDto[] {
		return plainToInstance(
			UserShortResponseDto,
			users.map((u: IUserDoc | IUserEntity) =>
				u instanceof Document ? u.toObject() : u
			)
		)
	}

	mapGet(user: IUserDoc | IUserEntity): UserGetResponseDto {
		return plainToInstance(
			UserGetResponseDto,
			user instanceof Document ? user.toObject() : user
		)
	}

	checkMobileNumber(mobileNumber: string): boolean {
		return /^\+?\d{8,20}$/.test(mobileNumber)
	}

	upload(file: IFile): string {
		return `${this.uploadAccessBaseUrl}/${file.filename || ""}`
	}
}
