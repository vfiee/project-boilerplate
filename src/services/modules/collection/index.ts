import { axios } from "../../axios"
import type {
	Batch,
	BatchDetail,
	Capabilities,
	Candidate,
	Page,
	Plan,
	PlanInput,
	RunResult,
	Source,
	SchedulerHealth
} from "./types"

const config = { module: "music", showError: false }
const base = "/admin/media"
function read<T>(path: string, signal?: AbortSignal) {
	return axios.get<unknown, T>(base + path, { ...config, signal })
}
function list<T>(path: string, page: number, signal: AbortSignal) {
	return axios.get<unknown, Page<T>>(base + path, {
		...config,
		signal,
		preservePagination: true,
		params: { page, perPage: 10 }
	})
}
function post<T = unknown>(path: string, body?: unknown) {
	return axios.post<unknown, T>(base + path, body, config)
}

export const collectionApi = {
	capabilities: (signal: AbortSignal) =>
		read<Capabilities>("/capabilities", signal),
	sources: (signal: AbortSignal) => read<Source[]>("/sources", signal),
	changeSource: (source: Source) =>
		post(
			"/sources/" +
				encodeURIComponent(source.host) +
				(source.enabled ? "/disable" : "/enable")
		),
	batches: (page: number, signal: AbortSignal, planId?: string) =>
		list<Batch>(
			planId ? "/plans/" + encodeURIComponent(planId) + "/runs" : "/batches",
			page,
			signal
		),
	batch: (id: string, signal: AbortSignal) =>
		read<BatchDetail>("/batches/" + encodeURIComponent(id), signal),
	items: (id: string, page: number, signal: AbortSignal) =>
		list<Candidate>(
			"/batches/" + encodeURIComponent(id) + "/items",
			page,
			signal
		),
	start: (urls: string[], requestId: string) =>
		post<RunResult>("/batches", { urls, requestId }),
	stop: (id: string) => post("/batches/" + encodeURIComponent(id) + "/stop"),
	retry: (id: string) => post("/jobs/" + encodeURIComponent(id) + "/retry"),
	plans: (page: number, signal: AbortSignal) =>
		list<Plan>("/plans", page, signal),
	plan: (id: string, signal: AbortSignal) =>
		read<Plan>("/plans/" + encodeURIComponent(id), signal),
	health: (signal: AbortSignal) =>
		read<SchedulerHealth>("/plans/health", signal),
	preview: (input: PlanInput) =>
		post<{ urls: string[]; unsupportedLines: number[]; nextRuns: string[] }>(
			"/plans/preview",
			input
		),
	create: (input: PlanInput, requestId: string) =>
		post<Plan>("/plans", { ...input, requestId }),
	edit: (plan: Plan, input: PlanInput) =>
		axios.patch<unknown, Plan>(
			base + "/plans/" + plan.id,
			{ ...input, version: plan.version },
			config
		),
	changePlan: (plan: Plan, action: "pause" | "resume" | "disable") =>
		post<Plan>("/plans/" + plan.id + "/" + action, { version: plan.version }),
	run: (id: string, requestId: string) =>
		post<RunResult>("/plans/" + id + "/runs", { requestId })
}
