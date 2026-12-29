import { storageConfig } from "@boilerplate/storage"
import { mailConfig, smsConfig } from "@boilerplate/notify"
import databaseConfig from "./database.config"
import infrastructureStorageConfig from "./storage.config"
import emailConfig from "./email.config"
import smsRuntimeConfig from "./sms.config"

export const infrastructureConfigs = [
	databaseConfig,
	storageConfig,
	infrastructureStorageConfig,
	mailConfig,
	smsConfig,
	emailConfig,
	smsRuntimeConfig
]
