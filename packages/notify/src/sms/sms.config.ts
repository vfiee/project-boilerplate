import { registerAs } from "@nestjs/config"

export default registerAs("sms", (): Record<string, any> => ({
	provider: process.env.SMS_PROVIDER || process.env.MESSAGING_PROVIDER || "log",
	defaultSender:
		process.env.SMS_DEFAULT_SENDER ||
		process.env.MESSAGING_DEFAULT_SENDER ||
		"NESTJS"
}))
