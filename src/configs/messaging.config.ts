import { registerAs } from "@nestjs/config"

export default registerAs(
	"messaging",
	(): Record<string, any> => ({
		provider: process.env.MESSAGING_PROVIDER || "log",
		defaultSender: process.env.MESSAGING_DEFAULT_SENDER || "NESTJS"
	})
)
