import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from "@nestjs/common"
import { timingSafeEqual } from "crypto"
import { CONTEXT_HEADERS } from "../../contracts/src"

export function safeCompareSecret(provided: string, expected: string): boolean {
	const a = Buffer.from(provided, "utf8")
	const b = Buffer.from(expected, "utf8")
	if (a.length !== b.length) {
		return false
	}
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
			throw new ForbiddenException("Invalid internal service key")
		}

		return true
	}
}
