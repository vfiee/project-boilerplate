import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from "@nestjs/common"
import { createHash, timingSafeEqual } from "crypto"
import { CONTEXT_HEADERS } from "../../../contracts/src"
import { getRequestLanguage, translateCommon } from "../i18n/i18n"

/**
 * Constant-time comparison using SHA-256 digests so neither byte content
 * nor secret length leaks via timing side channels.
 */
export function safeCompareSecret(provided: string, expected: string): boolean {
	const a = createHash("sha256").update(provided, "utf8").digest()
	const b = createHash("sha256").update(expected, "utf8").digest()
	return timingSafeEqual(a, b)
}

/**
 * Ensures downstream microservice requests originate from the API Gateway
 * (or another trusted internal caller) when INTERNAL_API_KEY is configured.
 * Uses constant-time comparison to prevent timing side-channel attacks.
 */
@Injectable()
export class InternalKeyGuard implements CanActivate {
	canActivate(context: ExecutionContext): boolean {
		const expectedKey = process.env.INTERNAL_API_KEY
		if (!expectedKey) {
			return true
		}

		const request = context.switchToHttp().getRequest()
		const providedKey = request?.headers?.[CONTEXT_HEADERS.INTERNAL_KEY]

		if (
			typeof providedKey !== "string" ||
			!safeCompareSecret(providedKey, expectedKey)
		) {
			throw new ForbiddenException(
				translateCommon("invalidInternalKey", getRequestLanguage(request))
			)
		}

		return true
	}
}
