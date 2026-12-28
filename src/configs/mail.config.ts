import { registerAs } from "@nestjs/config"

export default registerAs(
	"mail",
	(): Record<string, any> => ({
		provider: process.env.MAIL_PROVIDER || "log",
		from: process.env.MAIL_FROM || "noreply@example.com",
		smtp: {
			host: process.env.MAIL_SMTP_HOST || "127.0.0.1",
			port: Number(process.env.MAIL_SMTP_PORT || 587),
			secure: process.env.MAIL_SMTP_SECURE === "true",
			user: process.env.MAIL_SMTP_USER || "",
			pass: process.env.MAIL_SMTP_PASS || ""
		}
	})
)
