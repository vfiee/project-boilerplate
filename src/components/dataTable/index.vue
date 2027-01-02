<script setup lang="ts" generic="T extends object">
import { useTableHeight } from "@/hooks"
import type { TablePagination } from "@/hooks"
import type { TableColumnType, TableColumnsType } from "ant-design-vue"
import { computed, ref } from "vue"
import type { VNodeChild } from "vue"
import DataPagination from "../dataPagination/index.vue"

defineOptions({
	name: "DataTable"
})

defineSlots<{
	toolbar?: () => VNodeChild
	toolbarExtra?: () => VNodeChild
	headerCell?: (props: {
		title: unknown
		column: TableColumnType<T>
	}) => VNodeChild
	bodyCell?: (props: {
		text: unknown
		value: unknown
		record: T
		index: number
		column: TableColumnType<T>
	}) => VNodeChild
	emptyText?: () => VNodeChild
}>()

const props = withDefaults(
	defineProps<{
		columns: TableColumnsType<T>
		dataSource: T[]
		loading?: boolean
		rowKey?: string | ((record: T) => string | number)
		pagination?: false | TablePagination
		scroll?: { x?: number | string | true; y?: number | string }
		size?: "small" | "middle" | "large"
		bordered?: boolean
		/** 是否根据视口自动计算表格内容区高度 */
		autoHeight?: boolean
		/** 开启 autoHeight 时距离视口底部的预留高度（px） */
		bottomOffset?: number
		/** 开启 autoHeight 时的最小高度（px） */
		minHeight?: number
	}>(),
	{
		loading: false,
		rowKey: "id",
		pagination: false,
		scroll: () => ({ x: "max-content" }),
		size: "middle",
		bordered: false,
		autoHeight: false,
		bottomOffset: 24,
		minHeight: 200
	}
)

const emit = defineEmits<{
	pageChange: [page: number, pageSize: number]
}>()

const tableWrapRef = ref<HTMLElement | null>(null)
const paginationWrapRef = ref<HTMLElement | null>(null)

const { height: autoTableHeight } = useTableHeight(tableWrapRef, {
	enabled: () => props.autoHeight && props.scroll?.y === undefined,
	bottomOffset: props.bottomOffset,
	minHeight: props.minHeight,
	paginationRef: paginationWrapRef
})

const mergedScroll = computed(() => {
	const base = props.scroll ?? { x: "max-content" }
	if (base.y !== undefined || !props.autoHeight || !autoTableHeight.value) {
		return base
	}
	return {
		...base,
		y: autoTableHeight.value
	}
})

function onPageChange(nextPage: number, nextPageSize: number) {
	emit("pageChange", nextPage, nextPageSize)
}
</script>

<template>
	<div class="flex flex-col">
		<div
			v-if="$slots.toolbar || $slots.toolbarExtra"
			class="flex flex-wrap items-center justify-between gap-12px pb-12px">
			<div class="flex flex-wrap items-center gap-8px">
				<slot name="toolbar" />
			</div>
			<div class="flex flex-wrap items-center gap-8px">
				<slot name="toolbarExtra" />
			</div>
		</div>

		<div ref="tableWrapRef">
			<ATable
				:columns="columns"
				:data-source="dataSource"
				:loading="loading"
				:row-key="rowKey"
				:scroll="mergedScroll"
				:size="size"
				:bordered="bordered"
				:pagination="false">
				<template v-if="$slots.headerCell" #headerCell="slotProps">
					<slot name="headerCell" v-bind="slotProps" />
				</template>
				<template v-if="$slots.bodyCell" #bodyCell="slotProps">
					<slot
						name="bodyCell"
						:text="slotProps.text"
						:value="slotProps.value"
						:record="slotProps.record as T"
						:index="slotProps.index"
						:column="slotProps.column as TableColumnType<T>" />
				</template>
				<template v-if="$slots.emptyText" #emptyText>
					<slot name="emptyText" />
				</template>
			</ATable>
		</div>

		<div v-if="pagination" ref="paginationWrapRef">
			<DataPagination
				:page="pagination.page"
				:page-size="pagination.pageSize"
				:total="pagination.total"
				:disabled="loading"
				:show-size-changer="pagination.showSizeChanger"
				:show-quick-jumper="pagination.showQuickJumper"
				:page-size-options="pagination.pageSizeOptions"
				@change="onPageChange" />
		</div>
	</div>
</template>
