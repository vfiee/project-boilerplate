import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from "@nestjs/common"
import { CONTEXT_HEADERS } from "../../contracts/src"

/**
 * Ensures downstream microservice requests originate from the API Gateway
 * (or another trusted internal caller) when INTERNAL_API_KEY is configured.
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

		if (!providedKey || providedKey !== expectedKey) {
			throw new ForbiddenException("Invalid internal service key")
		}

		return true
	}
}
