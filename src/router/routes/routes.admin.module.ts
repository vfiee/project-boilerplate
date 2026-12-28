import { ActivityModule } from "@app/modules/activity/activity.module"
import { ApiKeyModule } from "@app/modules/api-key/api-key.module"
import { ApiKeyAdminController } from "@app/modules/api-key/controllers/api-key.admin.controller"
import { AuthModule } from "@app/modules/auth/auth.module"
import { AuthAdminController } from "@app/modules/auth/controllers/auth.admin.controller"
import { AwsModule } from "@app/modules/aws/aws.module"
import { CountryModule } from "@app/modules/country/country.module"
import { EmailModule } from "@app/modules/email/email.module"
import { PasswordHistoryModule } from "@app/modules/password-history/password-history.module"
import { RoleAdminController } from "@app/modules/role/controllers/role.admin.controller"
import { RoleModule } from "@app/modules/role/role.module"
import { SessionModule } from "@app/modules/session/session.module"
import { UserAdminController } from "@app/modules/user/controllers/user.admin.controller"
import { UserModule } from "@app/modules/user/user.module"
import { VerificationAdminController } from "@app/modules/verification/controllers/verification.admin.controller"
import { VerificationModule } from "@app/modules/verification/verification.module"
import { ENUM_WORKER_QUEUES } from "@app/worker/enums/worker.enum"
import { BullModule } from "@nestjs/bullmq"
import { Module } from "@nestjs/common"

@Module({
	controllers: [
		ApiKeyAdminController,
		RoleAdminController,
		UserAdminController,
		AuthAdminController,
		VerificationAdminController
		// SessionAdminController,
		// PasswordHistoryAdminController,
		// ActivityAdminController,
	],
	providers: [],
	exports: [],
	imports: [
		UserModule,
		EmailModule,
		AuthModule,
		AwsModule,
		CountryModule,
		SessionModule,
		PasswordHistoryModule,
		ActivityModule,
		ApiKeyModule,
		RoleModule,
		VerificationModule,
		BullModule.registerQueueAsync({
			name: ENUM_WORKER_QUEUES.EMAIL_QUEUE
		}),
		BullModule.registerQueueAsync({
			name: ENUM_WORKER_QUEUES.SMS_QUEUE
		})
	]
})
export class RoutesAdminModule {}
