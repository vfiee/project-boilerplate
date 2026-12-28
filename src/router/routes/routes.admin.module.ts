import { ActivityModule } from "@app/modules/activity/activity.module"
import { ApiKeyModule } from "@app/modules/api-key/api-key.module"
import { ApiKeyAdminController } from "@app/modules/api-key/controllers/api-key.admin.controller"
import { AuthModule } from "@app/modules/auth/auth.module"
import { AuthAdminController } from "@app/modules/auth/controllers/auth.admin.controller"
import { MailModule } from "@app/modules/mail/mail.module"
import { StorageModule } from "@app/modules/storage/storage.module"
import { RoleAdminController } from "@app/modules/role/controllers/role.admin.controller"
import { RoleModule } from "@app/modules/role/role.module"
import { SessionModule } from "@app/modules/session/session.module"
import { UserAdminController } from "@app/modules/user/controllers/user.admin.controller"
import { UserModule } from "@app/modules/user/user.module"
import { ENUM_WORKER_QUEUES } from "@app/worker/enums/worker.enum"
import { BullModule } from "@nestjs/bullmq"
import { Module } from "@nestjs/common"

@Module({
	controllers: [
		ApiKeyAdminController,
		RoleAdminController,
		UserAdminController,
		AuthAdminController
	],
	providers: [],
	exports: [],
	imports: [
		UserModule,
		MailModule,
		AuthModule,
		StorageModule,
		SessionModule,
		ActivityModule,
		ApiKeyModule,
		RoleModule,
		BullModule.registerQueueAsync({
			name: ENUM_WORKER_QUEUES.EMAIL_QUEUE
		}),
		BullModule.registerQueueAsync({
			name: ENUM_WORKER_QUEUES.SMS_QUEUE
		})
	]
})
export class RoutesAdminModule {}
