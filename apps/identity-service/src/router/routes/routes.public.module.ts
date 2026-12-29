import { ResetPasswordPublicController } from "@app/modules/user/reset-password/controllers/reset-password.public.controller"
import { ResetPasswordModule } from "@app/modules/user/reset-password/reset-password.module"
import { UserModule } from "@app/modules/user/user.module"
import { AuthModule } from "@app/modules/auth/auth.module"
import { ApiKeyModule } from "@app/modules/api-key/api-key.module"
import { ENUM_WORKER_QUEUES } from "@app/worker/enums/worker.enum"
import { BullModule } from "@nestjs/bullmq"
import { Module } from "@nestjs/common"

@Module({
	imports: [
		ResetPasswordModule,
		UserModule,
		AuthModule,
		ApiKeyModule,
		BullModule.registerQueueAsync({
			name: ENUM_WORKER_QUEUES.EMAIL_QUEUE
		})
	],
	controllers: [ResetPasswordPublicController]
})
export class RoutesPublicModule {}
