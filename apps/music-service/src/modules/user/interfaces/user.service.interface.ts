import {
	IDatabaseCreateOptions,
	IDatabaseFindAllOptions,
	IDatabaseFindOneOptions,
	IDatabaseGetTotalOptions,
	IDatabaseSaveOptions,
	IDatabaseSoftDeleteOptions
} from "@boilerplate/database"
import {
	MusicUserAdminUpdateRequestDto,
	MusicUserUpdatePreferencesRequestDto,
	MusicUserUpdateProfileRequestDto
} from "../dtos/request/user.request.dto"
import {
	MusicUserAdminResponseDto,
	MusicUserMeResponseDto,
	MusicUserPublicProfileResponseDto
} from "../dtos/response/user.response.dto"
import { ENUM_MUSIC_USER_STATUS } from "../enums/user.enum"
import { MusicUserDoc } from "../repository/entities/music-user.entity"

export interface IMusicUserService {
	findAll(
		find?: Record<string, any>,
		options?: IDatabaseFindAllOptions
	): Promise<MusicUserDoc[]>
	getTotal(
		find?: Record<string, any>,
		options?: IDatabaseGetTotalOptions
	): Promise<number>
	findOneByUserId(
		userId: string,
		options?: IDatabaseFindOneOptions
	): Promise<MusicUserDoc | null>
	getOrCreateByUserId(
		userId: string,
		options?: IDatabaseCreateOptions
	): Promise<MusicUserDoc>
	updateProfile(
		doc: MusicUserDoc,
		dto: MusicUserUpdateProfileRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc>
	updatePreferences(
		doc: MusicUserDoc,
		dto: MusicUserUpdatePreferencesRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc>
	adminUpdate(
		doc: MusicUserDoc,
		dto: MusicUserAdminUpdateRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc>
	updateStatus(
		doc: MusicUserDoc,
		status: ENUM_MUSIC_USER_STATUS,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc>
	softDelete(
		doc: MusicUserDoc,
		options?: IDatabaseSoftDeleteOptions
	): Promise<MusicUserDoc>
	mapPublicProfile(doc: MusicUserDoc): MusicUserPublicProfileResponseDto
	mapMe(doc: MusicUserDoc): MusicUserMeResponseDto
	mapAdmin(doc: MusicUserDoc): MusicUserAdminResponseDto
	mapAdminList(docs: MusicUserDoc[]): MusicUserAdminResponseDto[]
}
