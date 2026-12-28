import { Module } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { STORAGE_PROVIDER } from "src/modules/storage/interfaces/storage.provider.interface"
import { LocalStorageProvider } from "src/modules/storage/providers/local-storage.provider"
import { StorageService } from "src/modules/storage/services/storage.service"

@Module({
	providers: [
		LocalStorageProvider,
		{
			provide: STORAGE_PROVIDER,
			inject: [ConfigService, LocalStorageProvider],
			useFactory: (
				_configService: ConfigService,
				localProvider: LocalStorageProvider
			) => {
				// Default local disk driver; S3-compatible provider can be plugged in via STORAGE_DRIVER=s3
				return localProvider
			}
		},
		StorageService
	],
	exports: [StorageService, STORAGE_PROVIDER]
})
export class StorageModule {}
