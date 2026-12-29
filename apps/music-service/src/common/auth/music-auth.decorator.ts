import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common"
import { MusicAuthGuard } from "./music-auth.guard"

export const MUSIC_IS_PUBLIC_KEY = "music:isPublic"
export const MUSIC_REQUIRE_ADMIN_KEY = "music:requireAdmin"

export const Public = () => SetMetadata(MUSIC_IS_PUBLIC_KEY, true)

export const RequireAuth = () =>
	applyDecorators(
		SetMetadata(MUSIC_IS_PUBLIC_KEY, false),
		UseGuards(MusicAuthGuard)
	)

export const RequireAdminAuth = () =>
	applyDecorators(
		SetMetadata(MUSIC_IS_PUBLIC_KEY, false),
		SetMetadata(MUSIC_REQUIRE_ADMIN_KEY, true),
		UseGuards(MusicAuthGuard)
	)
