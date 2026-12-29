import { registerAs } from "@nestjs/config"

export default registerAs("sms", () => ({
	driver: process.env.SMS_DRIVER || "log",
	cooldownSeconds: Number(process.env.SMS_CODE_COOLDOWN_SECONDS || 60),
	dailyLimit: Number(process.env.SMS_CODE_DAILY_LIMIT || 10)
}))
