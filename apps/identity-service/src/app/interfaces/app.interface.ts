import { ValidationError } from "class-validator"
import {
	IMessageValidationError,
	IMessageValidationImportError,
	IMessageValidationImportErrorParam
} from "@boilerplate/core"
import { IResponseMetadata } from "@boilerplate/core"

export interface IAppException {
	statusCode: number
	message: string
	errors?: IMessageValidationError[] | ValidationError[]
	data?: Record<string, any>
	_metadata?: IResponseMetadata
}

export interface IAppImportException extends Omit<IAppException, "errors"> {
	statusCode: number
	message: string
	errors?:
		| IMessageValidationImportErrorParam[]
		| IMessageValidationImportError[]
	data?: Record<string, any>
	_metadata?: IResponseMetadata
}
