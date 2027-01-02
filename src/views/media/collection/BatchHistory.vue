<script setup lang="ts">
import DataTable from "@/components/dataTable/index.vue"
import { Alert } from "ant-design-vue"
import { collectionApi as api } from "@/services/modules/collection"
import type { Batch, Permission } from "@/services/modules/collection/types"
import { formatTime, usePage } from "./useCollection"
import StatusTag from "./StatusTag.vue"
const props = defineProps<{
	planId?: string
	can: (action: Permission) => boolean
}>()
defineEmits<{ open: [id: string]; schedule: [id: string] }>()
const { result, error, loading, pagination, page, refresh } = usePage(
	(p, signal) => api.batches(p, signal, props.planId),
	rows => rows.some(b => ["queued", "running"].includes(b.status))
)
function onPageChange(nextPage: number) {
	page.value = nextPage
}
const columns = [
	{ title: "批次", key: "id", width: 145 },
	{ title: "执行方式", key: "trigger", width: 110 },
	{ title: "状态", key: "status", width: 110 },
	{ title: "成功 / 失败 / 总数", key: "counts", width: 155 },
	{ title: "创建时间", key: "created", width: 180 },
	{ title: "操作", key: "actions", width: 175 }
]
const triggers: Record<string, string> = {
	manual: "手动",
	scheduled: "定时",
	recovery: "补跑"
}
</script>
<template>
	<Alert v-if="error" type="error" :message="error" show-icon />
	<DataTable
		v-else
		:columns="columns"
		row-key="batchId"
		:data-source="(result?.data ?? []) as Batch[]"
		:pagination="{
			page: pagination.current,
			pageSize: pagination.pageSize,
			total: pagination.total,
			showSizeChanger: false,
			showQuickJumper: false
		}"
		:loading="loading && !result"
		size="middle"
		:scroll="{ x: 875 }"
		@page-change="onPageChange">
		<template #toolbar>
			<strong>采集记录</strong>
		</template>
		<template #toolbarExtra>
			<a-button @click="refresh" :loading="loading">刷新记录</a-button>
		</template>
		<template #bodyCell="{ column, record }">
			<template v-if="column.key === 'id'"
				><a-tooltip :title="record.batchId">{{
					record.batchId.slice(0, 12)
				}}</a-tooltip></template
			>
			<template v-else-if="column.key === 'trigger'">{{
				triggers[record.trigger] ?? record.trigger
			}}</template>
			<StatusTag v-else-if="column.key === 'status'" :status="record.status" />
			<template v-else-if="column.key === 'counts'"
				>{{ record.success ?? "—" }} / {{ record.failed ?? "—" }} /
				{{ record.total ?? "—" }}</template
			>
			<template v-else-if="column.key === 'created'">{{
				formatTime(record.createdAt)
			}}</template>
			<a-space v-else-if="column.key === 'actions'">
				<a-button
					type="link"
					size="small"
					@click="$emit('open', record.batchId)"
					>详情</a-button
				>
				<a-button
					v-if="can('manage') && !planId"
					type="link"
					size="small"
					@click="$emit('schedule', record.batchId)"
					>开启定时</a-button
				>
			</a-space>
		</template>
	</DataTable>
</template>
