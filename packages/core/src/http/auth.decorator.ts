import { SetMetadata } from "@nestjs/common"

export const IS_PUBLIC_KEY = "auth:isPublic"
export const IS_OPTIONAL_AUTH_KEY = "auth:isOptional"
export const REQUIRE_ADMIN_KEY = "auth:requireAdmin"

/**
 * Explicitly mark an endpoint as publicly accessible without login.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)

/**
 * Allow anonymous requests; if a Bearer token is supplied, it is still
 * verified by the gateway and returns 401 when invalid/expired.
 */
export const OptionalAuth = () => SetMetadata(IS_OPTIONAL_AUTH_KEY, true)

/**
 * Mark an admin endpoint that can never be bypassed by @Public().
 */
export const RequireAdmin = () => SetMetadata(REQUIRE_ADMIN_KEY, true)
