import { registerAs } from "@nestjs/config"

export default registerAs("infrastructureStorage", () => ({
	cdnBaseUrl: (process.env.STORAGE_CDN_BASE_URL || "").replace(/\/+$/, ""),
	presignExpiresInSeconds: Number(
		process.env.STORAGE_PRESIGN_EXPIRES_IN || 600
	),
	readUrlExpiresInSeconds: Number(
		process.env.STORAGE_READ_URL_EXPIRES_IN || 3600
	),
	defaultPartSizeBytes: Number(
		process.env.STORAGE_MULTIPART_PART_SIZE || 5 * 1024 * 1024
	),
	pendingTtlHours: Number(process.env.STORAGE_PENDING_TTL_HOURS || 24)
}))
