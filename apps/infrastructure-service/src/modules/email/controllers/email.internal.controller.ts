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
	EmailSendBatchRequestDto,
	EmailSendBatchSchema,
	EmailSendRequestDto,
	EmailSendSchema,
	EmailSendTemplateRequestDto,
	EmailSendTemplateSchema
} from "../dtos/request/email.send.request.dto"
import { EmailDispatchService } from "../services/email-dispatch.service"

@ApiTags("email (internal)")
@ApiSecurity("internal-key")
@Public()
@UseGuards(InternalKeyGuard)
@Controller({ path: "/email" })
export class EmailInternalController {
	constructor(private readonly emailDispatchService: EmailDispatchService) {}

	@ApiOperation({ summary: "发送单封邮件（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(EmailSendSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send")
	async send(
		@Body(new ZodValidationPipe(EmailSendSchema)) body: EmailSendRequestDto
	) {
		return { data: await this.emailDispatchService.send(body) }
	}

	@ApiOperation({ summary: "批量发送邮件（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(EmailSendBatchSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send-batch")
	async sendBatch(
		@Body(new ZodValidationPipe(EmailSendBatchSchema))
		body: EmailSendBatchRequestDto
	) {
		return { data: await this.emailDispatchService.sendBatch(body) }
	}

	@ApiOperation({ summary: "基于模板发送邮件（仅内网）" })
	@ApiBody({ schema: zodToOpenApiSchema(EmailSendTemplateSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/send-template")
	async sendTemplate(
		@Body(new ZodValidationPipe(EmailSendTemplateSchema))
		body: EmailSendTemplateRequestDto
	) {
		return { data: await this.emailDispatchService.sendTemplate(body) }
	}

	@ApiOperation({ summary: "查询邮件模板列表（仅内网）" })
	@Get("/templates")
	templates() {
		return { data: this.emailDispatchService.listTemplates() }
	}

	@ApiOperation({ summary: "分页查询邮件发送记录（仅内网）" })
	@Get("/logs")
	async listLogs(
		@Query("page") page?: string,
		@Query("perPage") perPage?: string,
		@Query("status") status?: string
	) {
		return this.emailDispatchService.listLogs({
			page: page ? Number(page) : undefined,
			perPage: perPage ? Number(perPage) : undefined,
			status
		})
	}

	@ApiOperation({ summary: "查询单条邮件发送记录（仅内网）" })
	@Get("/logs/:logId")
	async getLog(@Param("logId") logId: string) {
		return { data: await this.emailDispatchService.getLog(logId) }
	}
}
