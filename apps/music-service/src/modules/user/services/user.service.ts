import {
	IDatabaseCreateOptions,
	IDatabaseFindAllOptions,
	IDatabaseFindOneOptions,
	IDatabaseGetTotalOptions,
	IDatabaseSaveOptions,
	IDatabaseSoftDeleteOptions
} from "@boilerplate/database"
import { Injectable } from "@nestjs/common"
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
import {
	ENUM_MUSIC_AUDIO_QUALITY,
	ENUM_MUSIC_USER_STATUS
} from "../enums/user.enum"
import { IMusicUserService } from "../interfaces/user.service.interface"
import {
	MusicUserDoc,
	MusicUserEntity
} from "../repository/entities/music-user.entity"
import { MusicUserRepository } from "../repository/repositories/music-user.repository"

@Injectable()
export class MusicUserService implements IMusicUserService {
	constructor(private readonly musicUserRepository: MusicUserRepository) {}

	async findAll(
		find?: Record<string, any>,
		options?: IDatabaseFindAllOptions
	): Promise<MusicUserDoc[]> {
		return this.musicUserRepository.findAll<MusicUserDoc>(find, options)
	}

	async getTotal(
		find?: Record<string, any>,
		options?: IDatabaseGetTotalOptions
	): Promise<number> {
		return this.musicUserRepository.getTotal(find, options)
	}

	async findOneByUserId(
		userId: string,
		options?: IDatabaseFindOneOptions
	): Promise<MusicUserDoc | null> {
		return this.musicUserRepository.findOne<MusicUserDoc>({ userId }, options)
	}

	async getOrCreateByUserId(
		userId: string,
		options?: IDatabaseCreateOptions
	): Promise<MusicUserDoc> {
		const existing = await this.findOneByUserId(userId)
		if (existing) {
			return existing
		}
		const entity = new MusicUserEntity()
		entity.userId = userId
		entity.nickname = `Listener-${userId.slice(0, 6)}`
		entity.bio = ""
		entity.status = ENUM_MUSIC_USER_STATUS.NORMAL
		entity.tags = []
		entity.preferences = {
			audioQuality: ENUM_MUSIC_AUDIO_QUALITY.STANDARD,
			language: "zh-cn",
			autoplay: true,
			favoriteGenres: []
		}
		entity.stats = {
			playlistCount: 0,
			likedTrackCount: 0,
			listenSeconds: 0
		}
		return this.musicUserRepository.create<MusicUserEntity>(entity, options)
	}

	async updateProfile(
		doc: MusicUserDoc,
		dto: MusicUserUpdateProfileRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc> {
		if (dto.nickname !== undefined) doc.nickname = dto.nickname
		if (dto.avatarKey !== undefined) doc.avatarKey = dto.avatarKey
		if (dto.bio !== undefined) doc.bio = dto.bio
		if (dto.region !== undefined) doc.region = dto.region
		return this.musicUserRepository.save(doc, options)
	}

	async updatePreferences(
		doc: MusicUserDoc,
		dto: MusicUserUpdatePreferencesRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc> {
		doc.preferences = {
			...doc.preferences,
			...(dto.audioQuality !== undefined && { audioQuality: dto.audioQuality }),
			...(dto.language !== undefined && { language: dto.language }),
			...(dto.autoplay !== undefined && { autoplay: dto.autoplay }),
			...(dto.favoriteGenres !== undefined && {
				favoriteGenres: dto.favoriteGenres
			})
		}
		return this.musicUserRepository.save(doc, options)
	}

	async adminUpdate(
		doc: MusicUserDoc,
		dto: MusicUserAdminUpdateRequestDto,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc> {
		if (dto.tags !== undefined) doc.tags = dto.tags
		return this.updateProfile(doc, dto, options)
	}

	async updateStatus(
		doc: MusicUserDoc,
		status: ENUM_MUSIC_USER_STATUS,
		options?: IDatabaseSaveOptions
	): Promise<MusicUserDoc> {
		doc.status = status
		return this.musicUserRepository.save(doc, options)
	}

	async softDelete(
		doc: MusicUserDoc,
		options?: IDatabaseSoftDeleteOptions
	): Promise<MusicUserDoc> {
		return this.musicUserRepository.softDelete(doc, options)
	}

	mapPublicProfile(doc: MusicUserDoc): MusicUserPublicProfileResponseDto {
		return {
			userId: doc.userId,
			nickname: doc.nickname,
			avatarKey: doc.avatarKey,
			bio: doc.bio,
			stats: {
				playlistCount: doc.stats?.playlistCount ?? 0,
				likedTrackCount: doc.stats?.likedTrackCount ?? 0,
				listenSeconds: doc.stats?.listenSeconds ?? 0
			}
		}
	}

	mapMe(doc: MusicUserDoc): MusicUserMeResponseDto {
		return {
			...this.mapPublicProfile(doc),
			region: doc.region,
			status: doc.status,
			preferences: {
				audioQuality:
					doc.preferences?.audioQuality ?? ENUM_MUSIC_AUDIO_QUALITY.STANDARD,
				language: doc.preferences?.language ?? "zh-cn",
				autoplay: doc.preferences?.autoplay ?? true,
				favoriteGenres: doc.preferences?.favoriteGenres ?? []
			}
		}
	}

	mapAdmin(doc: MusicUserDoc): MusicUserAdminResponseDto {
		return {
			...this.mapMe(doc),
			_id: doc._id,
			tags: doc.tags ?? [],
			createdAt: doc.createdAt,
			updatedAt: doc.updatedAt
		}
	}

	mapAdminList(docs: MusicUserDoc[]): MusicUserAdminResponseDto[] {
		return docs.map(doc => this.mapAdmin(doc))
	}
}
