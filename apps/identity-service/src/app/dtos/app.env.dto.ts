import { ENUM_MESSAGE_LANGUAGE } from "@boilerplate/core"
import { z } from "zod"
import { ENUM_APP_ENVIRONMENT, ENUM_APP_TIMEZONE } from "src/app/enums/app.enum"

const booleanEnv = z.coerce.boolean()
const positiveIntEnv = z.coerce.number().int().min(1)

export const AppEnvSchema = z.object({
	APP_NAME: z.string().min(1),
	APP_ENV: z.enum(ENUM_APP_ENVIRONMENT),
	APP_LANGUAGE: z.enum(ENUM_MESSAGE_LANGUAGE),
	APP_TIMEZONE: z.enum(ENUM_APP_TIMEZONE),
	HOME_NAME: z.string().min(1),
	HOME_URL: z.string().url(),
	HTTP_HOST: z.string().min(1),
	HTTP_PORT: positiveIntEnv,
	DEBUG_ENABLE: booleanEnv,
	DEBUG_LEVEL: z.string().min(1),
	DEBUG_INTO_FILE: booleanEnv,
	DEBUG_PRETTIER: booleanEnv,
	MIDDLEWARE_CORS_ORIGIN: z.string().min(1),
	URL_VERSIONING_ENABLE: booleanEnv,
	URL_VERSION: positiveIntEnv,
	DATABASE_URL: z.string().min(1),
	DATABASE_DEBUG: booleanEnv,
	AUTH_JWT_AUDIENCE: z.string().min(1),
	AUTH_JWT_ISSUER: z.string().min(1),
	AUTH_JWT_JWKS_URI: z.string().min(1),
	AUTH_JWT_ACCESS_TOKEN_KID: z.string().min(1),
	AUTH_JWT_ACCESS_TOKEN_PRIVATE_KEY_PATH: z.string().min(1),
	AUTH_JWT_ACCESS_TOKEN_PUBLIC_KEY_PATH: z.string().min(1),
	AUTH_JWT_ACCESS_TOKEN_EXPIRED: z.string().min(1),
	AUTH_JWT_REFRESH_TOKEN_KID: z.string().min(1),
	AUTH_JWT_REFRESH_TOKEN_PRIVATE_KEY_PATH: z.string().min(1),
	AUTH_JWT_REFRESH_TOKEN_PUBLIC_KEY_PATH: z.string().min(1),
	AUTH_JWT_REFRESH_TOKEN_EXPIRED: z.string().min(1),
	STORAGE_DRIVER: z.string().optional(),
	STORAGE_LOCAL_ROOT_DIR: z.string().optional(),
	STORAGE_LOCAL_BASE_URL: z.string().optional(),
	STORAGE_S3_REGION: z.string().optional(),
	STORAGE_S3_BUCKET: z.string().optional(),
	STORAGE_S3_ENDPOINT: z.string().optional(),
	STORAGE_S3_ACCESS_KEY: z.string().optional(),
	STORAGE_S3_SECRET_KEY: z.string().optional(),
	MAIL_PROVIDER: z.string().optional(),
	MAIL_SMTP_HOST: z.string().optional(),
	MAIL_SMTP_PORT: positiveIntEnv.optional(),
	MAIL_SMTP_SECURE: z.string().optional(),
	MAIL_SMTP_USER: z.string().optional(),
	MAIL_SMTP_PASS: z.string().optional(),
	SMS_PROVIDER: z.string().optional(),
	MESSAGING_PROVIDER: z.string().optional(),
	AUTH_SOCIAL_GOOGLE_CLIENT_ID: z.string().optional(),
	AUTH_SOCIAL_GOOGLE_CLIENT_SECRET: z.string().optional(),
	AUTH_SOCIAL_APPLE_CLIENT_ID: z.string().optional(),
	AUTH_SOCIAL_APPLE_SIGN_IN_CLIENT_ID: z.string().optional(),
	REDIS_HOST: z.string().min(1),
	REDIS_PORT: positiveIntEnv,
	REDIS_USERNAME: z.string().optional(),
	REDIS_PASSWORD: z.string().optional(),
	SENTRY_DSN: z.string().optional()
})

export type AppEnvDto = z.infer<typeof AppEnvSchema>
