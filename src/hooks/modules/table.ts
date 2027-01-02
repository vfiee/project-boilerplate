import { useEventListener, useResizeObserver } from "@vueuse/core"
import {
	nextTick,
	onMounted,
	onScopeDispose,
	reactive,
	ref,
	shallowRef,
	toValue,
	watch
} from "vue"
import type { MaybeRefOrGetter, Ref } from "vue"

export interface TablePagination {
	page: number
	pageSize: number
	total: number
	showSizeChanger?: boolean
	showQuickJumper?: boolean
	pageSizeOptions?: string[]
}

export interface PageQuery {
	page: number
	perPage: number
	[key: string]: unknown
}

export interface PageResult<T> {
	data?: T[]
	_pagination?: { total?: number; totalPage?: number }
	_metadata?: { pagination?: { total?: number; totalPage?: number } }
}

export interface UseTableOptions<
	T,
	P extends Record<string, unknown> = Record<string, unknown>
> {
	/** 请求列表数据（支持传入 AbortSignal 自动取消过期请求） */
	fetcher: (
		query: PageQuery & P,
		signal: AbortSignal
	) => Promise<PageResult<T> | T[]>
	/** 初始搜索参数 */
	initialParams?: P
	/** 初始每页条数，默认 10 */
	pageSize?: number
	/** 是否在初始化时自动加载，默认 true */
	immediate?: boolean
	/** 自定义响应解析（不传时兼容 data + _metadata.pagination / _pagination） */
	transform?: (res: PageResult<T> | T[]) => { list: T[]; total: number }
}

function defaultTransform<T>(res: PageResult<T> | T[]): {
	list: T[]
	total: number
} {
	if (Array.isArray(res)) {
		return { list: res, total: res.length }
	}
	const list = Array.isArray(res?.data) ? res.data : []
	const total =
		res?._metadata?.pagination?.total ?? res?._pagination?.total ?? list.length
	return { list, total }
}

/**
 * 通用后台列表 hook：管理搜索条件、分页、加载状态与请求取消
 */
export function useTable<
	T,
	P extends Record<string, unknown> = Record<string, unknown>
>(options: UseTableOptions<T, P>) {
	const {
		fetcher,
		initialParams = {} as P,
		pageSize = 10,
		immediate = true,
		transform = defaultTransform
	} = options

	const defaultParams = { ...initialParams }
	const searchParams = reactive<P>({ ...defaultParams }) as P
	const pagination = reactive<TablePagination>({
		page: 1,
		pageSize,
		total: 0
	})

	const data = shallowRef<T[]>([])
	const loading = ref(false)
	const error = ref("")

	let controller: AbortController | null = null

	function abortPending() {
		controller?.abort()
		controller = null
	}

	async function load(overrides?: Partial<P>): Promise<void> {
		if (overrides) {
			Object.assign(searchParams, overrides)
		}

		abortPending()
		const currentController = new AbortController()
		controller = currentController

		loading.value = true
		error.value = ""

		try {
			const query = {
				...searchParams,
				page: pagination.page,
				perPage: pagination.pageSize
			} as PageQuery & P

			const res = await fetcher(query, currentController.signal)
			if (currentController.signal.aborted) return

			const parsed = transform(res)
			data.value = parsed.list
			pagination.total = parsed.total
		} catch (err) {
			if (currentController.signal.aborted) return
			error.value = err instanceof Error ? err.message : "加载失败，请重试"
		} finally {
			if (controller === currentController) {
				controller = null
				loading.value = false
			}
		}
	}

	function search(overrides?: Partial<P>): Promise<void> {
		pagination.page = 1
		return load(overrides)
	}

	function reset(): Promise<void> {
		for (const key of Object.keys(searchParams)) {
			delete (searchParams as Record<string, unknown>)[key]
		}
		Object.assign(searchParams, defaultParams)
		pagination.page = 1
		return load()
	}

	function refresh(): Promise<void> {
		return load()
	}

	function handlePageChange(
		nextPage: number,
		nextPageSize?: number
	): Promise<void> {
		if (nextPageSize && nextPageSize !== pagination.pageSize) {
			pagination.pageSize = nextPageSize
			pagination.page = 1
		} else {
			pagination.page = nextPage
		}
		return load()
	}

	onScopeDispose(abortPending)

	if (immediate) {
		void load()
	}

	return {
		searchParams,
		pagination,
		data,
		loading,
		error,
		load,
		search,
		reset,
		refresh,
		handlePageChange
	}
}

export interface UseTableHeightOptions {
	/** 距离视口底部的预留高度（px），默认 24 */
	bottomOffset?: number
	/** 最小表格内容区高度（px），默认 200 */
	minHeight?: number
	/** 是否启用动态高度计算，默认 true */
	enabled?: MaybeRefOrGetter<boolean>
	/** 分页栏元素 ref（自动扣除其高度） */
	paginationRef?: Ref<HTMLElement | null>
}

/**
 * 动态计算 Ant Design 表格内容区高度（scroll.y）
 */
export function useTableHeight(
	containerRef: Ref<HTMLElement | null>,
	options: UseTableHeightOptions = {}
) {
	const {
		bottomOffset = 24,
		minHeight = 200,
		enabled = true,
		paginationRef
	} = options

	const height = ref<number | undefined>(undefined)

	function update() {
		if (!toValue(enabled)) {
			height.value = undefined
			return
		}
		const el = containerRef.value
		if (!el) return

		const top = el.getBoundingClientRect().top
		const headerEl = el.querySelector<HTMLElement>(
			".ant-table-header, .ant-table-thead"
		)
		const headerHeight = headerEl?.getBoundingClientRect().height ?? 48
		const paginationHeight =
			paginationRef?.value?.getBoundingClientRect().height ?? 0

		const available =
			window.innerHeight - top - headerHeight - paginationHeight - bottomOffset
		height.value = Math.max(minHeight, Math.floor(available))
	}

	function scheduleUpdate() {
		void nextTick(update)
	}

	onMounted(scheduleUpdate)
	useEventListener(window, "resize", scheduleUpdate)
	useResizeObserver(document.body, scheduleUpdate)

	watch(() => toValue(enabled), scheduleUpdate)

	return {
		height,
		update: scheduleUpdate
	}
}
