export type Permission = "read" | "manage" | "run" | "stop" | "retry"
export interface Capabilities {
	permissions: Permission[]
	enabled: boolean
	hosts: string[]
}
export interface Source {
	host: string
	sourceKey?: string
	name?: string
	websiteUrl?: string
	entry?: string
	restriction?:
		| "pending_review"
		| "link_only"
		| "https_required"
		| "not_configured"
	enabled: boolean
}
export interface Page<T> {
	data: T[]
	_pagination: { total: number; totalPage: number }
}
export interface RunResult {
	batchId: string
	reused: boolean
}
export interface Batch {
	batchId: string
	trigger: string
	planId?: string
	actorId?: string
	createdAt: string
	finishedAt?: string
	status: string
	total: number
	success: number
	failed: number
}
export interface BatchDetail extends Batch {
	tasks: {
		taskId: string
		url: string
		status: string
		pages: number
		error?: string
		attempts: number
		partial?: boolean
		nextAttemptAt?: string
	}[]
	stats: { added: number; updated: number; unchanged: number; review: number }
}
export interface Candidate {
	taskId: string
	sourceItemId: string
	revision: number
	status: string
	record: {
		kind: string
		externalId: string
		title: string
		sourceUrl: string
		relatedTrackId?: string
		relatedMvId?: string
		artists?: string[]
		album?: string
	}
	resources: {
		jobId: string
		kind: string
		externalId?: string
		quality?: string
		status: string
		attempts: number
	}[]
}
export type Schedule =
	| { type: "interval"; minutes: number }
	| { type: "daily"; time: string }
	| { type: "weekly"; time: string; weekdays: number[] }
export interface PlanInput {
	name?: string
	batchId?: string
	urls?: string[]
	maxPages?: number
	schedule: Schedule
	timeZone: string
}
export interface Plan extends PlanInput {
	id: string
	urls: string[]
	version: number
	status: "active" | "paused" | "disabled"
	nextRunAt?: string
	nextRuns: string[]
	lastSuccessAt?: string
	pendingAt?: string
	lastMissedAt?: string
	lastError?: string
}
export type PlanDraft =
	| { urls: string[] }
	| { batchId: string }
	| { plan: Plan }
export interface SchedulerHealth {
	enabled: boolean
	heartbeat?: string
	lastScanFailed: boolean
	queue: { connected: boolean; queued: number; failed: number }
}
