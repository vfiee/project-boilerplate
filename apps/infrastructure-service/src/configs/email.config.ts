import { registerAs } from "@nestjs/config"

export default registerAs("email", () => ({
	driver: process.env.MAIL_DRIVER || "log",
	from: process.env.MAIL_FROM || "noreply@example.com"
}))
