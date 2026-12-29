import { ClientSession, HydratedDocument, PopulateOptions } from "mongoose"

export type IPaginationOrder = Record<string, "asc" | "desc">

export interface IDatabaseQueryContainOptions {
	fullWord: boolean
}

export type IDatabaseDocument<T> = HydratedDocument<T>

// Find
export interface IDatabaseOptions {
	select?: Record<string, boolean | number> | string
	join?: boolean | PopulateOptions | PopulateOptions[]
	session?: ClientSession
	withDeleted?: boolean
	timeoutMs?: number
}

export interface IDatabaseExistsOptions extends IDatabaseOptions {
	excludeId?: string
}

export interface IDatabaseFindOneOptions extends IDatabaseOptions {
	order?: IPaginationOrder
}

export type IDatabaseGetTotalOptions = Omit<IDatabaseOptions, "select">

export interface IDatabaseFindAllPagingOptions {
	limit: number
	offset: number
}

export interface IDatabaseFindAllOptions extends IDatabaseFindOneOptions {
	paging?: IDatabaseFindAllPagingOptions
}

export interface IDatabaseCursorOptions extends IDatabaseOptions {
	limit: number
	cursor?: string
	direction?: "asc" | "desc"
}

export interface IDatabaseCursorResult<T> {
	items: T[]
	nextCursor: string | null
	hasMore: boolean
}

export interface IDatabaseBulkWriteOptions {
	session?: ClientSession
	ordered?: boolean
}

// Action
type IDatabaseActionByOptions = {
	actionBy?: string
}

export type IDatabaseCreateOptions = Pick<IDatabaseOptions, "session"> &
	IDatabaseActionByOptions
export type IDatabaseUpdateOptions = Omit<IDatabaseOptions, "select" | "join"> &
	IDatabaseActionByOptions
export type IDatabaseUpsertOptions = Omit<IDatabaseOptions, "select" | "join"> &
	IDatabaseActionByOptions
export type IDatabaseDeleteOptions = Omit<IDatabaseOptions, "select" | "join"> &
	IDatabaseActionByOptions
export type IDatabaseSaveOptions = Pick<IDatabaseOptions, "session"> &
	IDatabaseActionByOptions
export type IDatabaseSoftDeleteOptions = IDatabaseOptions &
	IDatabaseActionByOptions

// Bulk
export type IDatabaseCreateManyOptions = Pick<IDatabaseOptions, "session"> &
	IDatabaseActionByOptions
export interface IDatabaseUpdateManyOptions
	extends
		Pick<IDatabaseOptions, "session" | "withDeleted">,
		IDatabaseActionByOptions {
	upsert?: boolean
}
export type IDatabaseDeleteManyOptions = Pick<
	IDatabaseOptions,
	"session" | "withDeleted"
> &
	IDatabaseActionByOptions

// Raw
export type IDatabaseAggregateOptions = Pick<
	IDatabaseOptions,
	"session" | "withDeleted" | "timeoutMs"
>
export type IDatabaseFindAllAggregateOptions = Omit<
	IDatabaseFindAllOptions,
	"join" | "select"
>
