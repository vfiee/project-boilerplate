import { registerAs } from "@nestjs/config"

export default registerAs(
	"email",
	(): Record<string, any> => ({
		fromEmail: "fiee_vyron@163.com",
		supportEmail: "support@vyron.me",
		transport: {
			host: "smtp.163.com",
			port: 25,
			secure: false,
			auth: {
				user: "fiee_vyron@163.com",
				pass: "UHd3vbRCVbnNF5yf"
			}
		}
	})
)
