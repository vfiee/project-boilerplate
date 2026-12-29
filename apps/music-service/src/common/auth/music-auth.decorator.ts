import {
	IS_OPTIONAL_AUTH_KEY,
	IS_PUBLIC_KEY,
	OptionalAuth,
	Public,
	REQUIRE_ADMIN_KEY,
	RequireAdmin
} from "@boilerplate/core"
import { applyDecorators, SetMetadata } from "@nestjs/common"

export const MUSIC_IS_PUBLIC_KEY = IS_PUBLIC_KEY
export const MUSIC_IS_OPTIONAL_AUTH_KEY = IS_OPTIONAL_AUTH_KEY
export const MUSIC_REQUIRE_ADMIN_KEY = REQUIRE_ADMIN_KEY

export { OptionalAuth, Public, RequireAdmin }

export const RequireAuth = () =>
	applyDecorators(
		SetMetadata(IS_PUBLIC_KEY, false),
		SetMetadata(IS_OPTIONAL_AUTH_KEY, false)
	)

export const RequireAdminAuth = () =>
	applyDecorators(
		SetMetadata(IS_PUBLIC_KEY, false),
		SetMetadata(IS_OPTIONAL_AUTH_KEY, false),
		RequireAdmin()
	)
