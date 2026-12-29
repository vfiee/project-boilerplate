import { DATABASE_CONNECTION_NAME } from "@boilerplate/database"
import { Module } from "@nestjs/common"
import { MongooseModule } from "@nestjs/mongoose"
import {
	NotificationLogEntity,
	NotificationLogSchema
} from "./repository/entities/notification-log.entity"
import { NotificationLogRepository } from "./repository/repositories/notification-log.repository"
import { NotificationLogService } from "./services/notification-log.service"

@Module({
	imports: [
		MongooseModule.forFeature(
			[
				{
					name: NotificationLogEntity.name,
					schema: NotificationLogSchema
				}
			],
			DATABASE_CONNECTION_NAME
		)
	],
	providers: [NotificationLogRepository, NotificationLogService],
	exports: [NotificationLogService]
})
export class NotificationLogModule {}
