import { DynamicModule, Module } from "@nestjs/common"
import { APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core"
import { ZodValidationPipe } from "../http/zod-validation.pipe"
import { RequestTimeoutInterceptor } from "./interceptors/request.timeout.interceptor"

@Module({})
export class RequestModule {
	static forRoot(): DynamicModule {
		return {
			module: RequestModule,
			controllers: [],
			providers: [
				{
					provide: APP_INTERCEPTOR,
					useClass: RequestTimeoutInterceptor
				},
				{
					provide: APP_PIPE,
					useFactory: () => new ZodValidationPipe()
				}
			],
			imports: []
		}
	}
}
