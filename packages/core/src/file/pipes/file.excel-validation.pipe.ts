import {
	Injectable,
	PipeTransform,
	UnprocessableEntityException,
	ValidationError
} from "@nestjs/common"
import type { ZodType } from "zod"
import { IMessageValidationImportErrorParam } from "../../i18n/message/interfaces/message.interface"
import { ENUM_FILE_STATUS_CODE_ERROR } from "../enums/file.status-code.enum"
import { FileImportException } from "../exceptions/file.import.exception"
import { IFileRows } from "../interfaces/file.interface"

//! only for excel and use after FileParsePipe
@Injectable()
export class FileExcelValidationPipe<
	T,
	N = Record<string, any>
> implements PipeTransform {
	constructor(private readonly schema: ZodType<T>) {}

	async transform(value: IFileRows<N>[]): Promise<IFileRows<T>[]> {
		if (!value) {
			return
		}

		await this.validate(value)
		return this.validateParse(value, this.schema)
	}

	async validate(value: IFileRows<N>[]): Promise<void> {
		if (!value || value.length === 0) {
			throw new UnprocessableEntityException({
				statusCode: ENUM_FILE_STATUS_CODE_ERROR.REQUIRED_EXTRACT_FIRST,
				message: "file.error.requiredParseFirst"
			})
		}
	}

	async validateParse(
		value: IFileRows<N>[],
		schema: ZodType<T>
	): Promise<IFileRows<T>[]> {
		const errors: IMessageValidationImportErrorParam[] = []
		const dtos: IFileRows<T>[] = []

		for (const [index, parse] of value.entries()) {
			const parsedRows: T[] = []
			const rowErrors: ValidationError[] = []

			for (const row of parse.data as unknown as unknown[]) {
				const result = schema.safeParse(row)
				if (result.success) {
					parsedRows.push(result.data)
				} else {
					for (const issue of result.error.issues) {
						rowErrors.push({
							property: issue.path.join("."),
							constraints: { [issue.code]: issue.message }
						})
					}
				}
			}

			if (rowErrors.length > 0) {
				errors.push({
					row: index,
					sheetName: parse.sheetName,
					errors: rowErrors
				})
			} else {
				dtos.push({
					sheetName: parse.sheetName,
					data: parsedRows
				})
			}
		}

		if (errors.length > 0) {
			throw new FileImportException(errors)
		}

		return dtos
	}
}
