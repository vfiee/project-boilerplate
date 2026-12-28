import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { STORAGE_PROVIDER } from "src/modules/storage/interfaces/storage.provider.interface"
import { LocalStorageProvider } from "src/modules/storage/providers/local-storage.provider"
import { S3StorageProvider } from "src/modules/storage/providers/s3-storage.provider"
import { StorageService } from "src/modules/storage/services/storage.service"

@Module({
	imports: [ConfigModule],
	providers: [
		LocalStorageProvider,
		S3StorageProvider,
		{
			provide: STORAGE_PROVIDER,
			inject: [ConfigService, LocalStorageProvider, S3StorageProvider],
			useFactory: (
				configService: ConfigService,
				localProvider: LocalStorageProvider,
				s3Provider: S3StorageProvider
			) => {
				return configService.get<string>("storage.driver") === "s3"
					? s3Provider
					: localProvider
			}
		},
		StorageService
	],
	exports: [StorageService, STORAGE_PROVIDER]
})
export class StorageModule {}
