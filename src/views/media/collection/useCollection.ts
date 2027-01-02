import { computed, shallowRef, watch, type WatchSource } from "vue"
import { useDocumentVisibility } from "@vueuse/core"
import { isAxiosError } from "axios"
import type { Page, Schedule } from "@/services/modules/collection/types"

export const weekdays = ["一", "二", "三", "四", "五", "六", "日"]
export function describeSchedule(rule: Schedule) {
	if (rule.type === "interval") return "每 " + rule.minutes + " 分钟"
	return (
		(rule.type === "weekly"
			? "每周" + rule.weekdays.map(n => weekdays[n - 1]).join("、")
			: "每天") +
		" " +
		rule.time
	)
}
export function formatTime(date?: string, timeZone?: string) {
	if (!date) return "—"
	const instant = new Date(date)
	try {
		return instant.toLocaleString("zh-CN", { hour12: false, timeZone })
	} catch {
		return instant.toUTCString()
	}
}
export function parseUrls(text: string) {
	return text
		.split(/\r?\n/)
		.map(url => url.trim())
		.filter(Boolean)
}
export function requestKey() {
	const bytes = crypto.getRandomValues(new Uint8Array(16))
	return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("")
}
export function messageFor(error: unknown) {
	if (isAxiosError(error)) {
		const status = error.response?.status
		if (status === 403) return "当前账号没有此操作权限"
		if (status === 409) return "记录已变更，请刷新后核对最新状态"
		if (status === 404) return "记录不存在或已失效"
		if (status === 400) return "提交内容有误，请核对网址、允许的来源和计划设置"
		if (status === 503) return "采集服务暂不可用，请稍后再试"
	}
	return "请求失败，请检查连接后重试"
}

// Keep the same request ID on a failed submission until the input changes.
export function useRequestId() {
	let lastKey: string | undefined
	let id = ""
	return {
		get(payload: unknown) {
			const key = JSON.stringify(payload)
			if (lastKey !== key) {
				lastKey = key
				id = requestKey()
			}
			return id
		},
		clear() {
			lastKey = undefined
		}
	}
}

export function useCommand() {
	const busy = shallowRef(false)
	async function perform(action: () => Promise<void>) {
		if (busy.value) return
		busy.value = true
		try {
			await action()
		} catch (error) {
			window.$message?.error(messageFor(error))
		} finally {
			busy.value = false
		}
	}
	return { busy, perform }
}

export function useRead<T>(
	load: (signal: AbortSignal) => Promise<T>,
	inputs: WatchSource[] = [],
	poll?: (result: T) => boolean
) {
	const result = shallowRef<T>()
	const loading = shallowRef(false)
	const error = shallowRef("")
	const revision = shallowRef(0)
	const refresh = () => {
		revision.value++
	}
	const visibility = useDocumentVisibility()
	watch(
		[revision, visibility, ...inputs],
		(values, prev, cleanup) => {
			const controller = new AbortController()
			let timer: ReturnType<typeof setTimeout> | undefined
			cleanup(() => {
				controller.abort()
				clearTimeout(timer)
			})
			if (visibility.value !== "visible") return
			if (prev?.length && inputs.some((_, i) => prev[i + 2] !== values[i + 2]))
				result.value = undefined
			async function run() {
				loading.value = true
				try {
					const next = await load(controller.signal)
					if (controller.signal.aborted) return
					result.value = next
					error.value = ""
					if (poll?.(next)) timer = setTimeout(run, 5000)
				} catch (e) {
					if (!controller.signal.aborted) {
						error.value = messageFor(e)
						result.value = undefined
					}
				} finally {
					if (!controller.signal.aborted) loading.value = false
				}
			}
			void run()
		},
		{ immediate: true }
	)
	return { result, loading, error, refresh }
}

export function usePage<T>(
	load: (page: number, signal: AbortSignal) => Promise<Page<T>>,
	poll?: (rows: T[]) => boolean
) {
	const page = shallowRef(1)
	const state = useRead(
		signal => load(page.value, signal),
		[page],
		result => poll?.(result.data) ?? false
	)
	const pagination = computed(() => ({
		current: page.value,
		pageSize: 10,
		total: state.result.value?._pagination.total ?? 0,
		showSizeChanger: false,
		onChange: (n: number) => {
			page.value = n
		}
	}))
	return { ...state, pagination, page }
}
