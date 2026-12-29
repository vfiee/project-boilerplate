import {
	InternalKeyGuard,
	Public,
	ZodValidationPipe,
	zodToOpenApiSchema
} from "@boilerplate/core"
import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Query,
	UseGuards
} from "@nestjs/common"
import { ApiBody, ApiOperation, ApiSecurity, ApiTags } from "@nestjs/swagger"
import {
	SmsSendBatchRequestDto,
	SmsSendBatchSchema,
	SmsSendCodeRequestDto,
	SmsSendCodeSchema,
	SmsSendRequestDto,
	SmsSendSchema
} from "../dtos/request/sms.send.request.dto"
import { SmsDispatchService } from "../services/sms-dispatch.service"

@ApiTags("sms (internal)")
@ApiSecurity("internal-key")
@Public()
@UseGuards(InternalKeyGuard)
@Controller({ path: "/sms" })
export class SmsInternalController {
	constructor(private readonly smsDispatchService: SmsDispatchService) {}

	@ApiOperation({ summary: "发送单条短信（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(SmsSendSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send")
	async send(
		@Body(new ZodValidationPipe(SmsSendSchema)) body: SmsSendRequestDto
	) {
		return { data: await this.smsDispatchService.send(body) }
	}

	@ApiOperation({ summary: "发送验证码短信（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(SmsSendCodeSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send-code")
	async sendCode(
		@Body(new ZodValidationPipe(SmsSendCodeSchema)) body: SmsSendCodeRequestDto
	) {
		return { data: await this.smsDispatchService.sendCode(body) }
	}

	@ApiOperation({ summary: "批量发送短信（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(SmsSendBatchSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send-batch")
	async sendBatch(
		@Body(new ZodValidationPipe(SmsSendBatchSchema))
		body: SmsSendBatchRequestDto
	) {
		return { data: await this.smsDispatchService.sendBatch(body) }
	}

	@ApiOperation({ summary: "查询短信模板列表（仅内网）" })
	@Get("/templates")
	templates() {
		return { data: this.smsDispatchService.listTemplates() }
	}

	@ApiOperation({ summary: "分页查询短信发送记录（仅内网，手机号脱敏）" })
	@Get("/logs")
	async listLogs(
		@Query("page") page?: string,
		@Query("perPage") perPage?: string,
		@Query("status") status?: string
	) {
		return this.smsDispatchService.listLogs({
			page: page ? Number(page) : undefined,
			perPage: perPage ? Number(perPage) : undefined,
			status
		})
	}

	@ApiOperation({ summary: "查询单条短信发送记录（仅内网）" })
	@Get("/logs/:logId")
	async getLog(@Param("logId") logId: string) {
		return { data: await this.smsDispatchService.getLog(logId) }
	}
}
