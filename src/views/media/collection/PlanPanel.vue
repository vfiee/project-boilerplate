<script setup lang="ts">
import DataTable from "@/components/dataTable/index.vue"
import { onUnmounted, shallowRef } from "vue"
import { Alert, Popconfirm } from "ant-design-vue"
import { collectionApi as api } from "@/services/modules/collection"
import type {
	Permission,
	Plan,
	PlanDraft,
	RunResult
} from "@/services/modules/collection/types"
import {
	describeSchedule,
	formatTime,
	useCommand,
	usePage,
	useRead,
	useRequestId
} from "./useCollection"
import BatchHistory from "./BatchHistory.vue"
import StatusTag from "./StatusTag.vue"

defineProps<{ can: (action: Permission) => boolean }>()
const emit = defineEmits<{
	edit: [draft: PlanDraft]
	run: [result: RunResult]
	open: [id: string]
}>()
const { result, loading, error, pagination, page, refresh } = usePage(api.plans)
function onPageChange(nextPage: number) {
	page.value = nextPage
}
const {
	result: health,
	error: healthError,
	refresh: refreshHealth
} = useRead(api.health)
const { busy, perform } = useCommand()
const selected = shallowRef<Plan>()
const key = useRequestId()
function reload() {
	refresh()
	refreshHealth()
}
const controller = new AbortController()
onUnmounted(() => controller.abort())
function history(id: string) {
	void perform(async () => {
		selected.value = await api.plan(id, controller.signal)
	})
}
function change(id: string, action: "pause" | "resume" | "disable") {
	const plan = result.value?.data.find(p => p.id === id)
	if (!plan) return
	void perform(async () => {
		await api.changePlan(plan, action)
		refresh()
	})
}
function run(id: string) {
	void perform(async () => {
		const task = await api.run(id, key.get(id))
		key.clear()
		emit("run", task)
	})
}
const fields = [
	{ title: "计划 / 范围", key: "name", width: 185 },
	{ title: "频率与时区", key: "schedule", width: 180 },
	{ title: "状态", key: "status", width: 115 },
	{ title: "下次执行", key: "next", width: 190 },
	{ title: "操作", key: "actions", width: 290 }
]
</script>
<template>
	<div class="toolbar">
		<strong>定时计划</strong
		><a-space>
			<a-button @click="reload" :loading="loading">刷新计划</a-button>
			<a-button
				v-if="can('manage')"
				type="primary"
				@click="emit('edit', { urls: [] })"
				>新建计划</a-button
			>
		</a-space>
	</div>
	<Alert
		v-if="healthError || health?.lastScanFailed"
		type="warning"
		show-icon
		:message="healthError || '近期计划扫描失败，请检查调度状态'" />
	<p v-else-if="health">
		调度服务{{ health.enabled ? "已启用" : "未启用" }}　最近心跳
		{{ formatTime(health.heartbeat) }}　排队 {{ health.queue.queued }}　失败
		{{ health.queue.failed }}　消息队列{{
			health.queue.connected ? "已连接" : "未连接"
		}}
	</p>
	<Alert v-if="error" type="error" :message="error" show-icon />
	<DataTable
		v-else
		row-key="id"
		:data-source="(result?.data ?? []) as Plan[]"
		:columns="fields"
		:loading="loading"
		:scroll="{ x: 960 }"
		:pagination="{
			page: pagination.current,
			pageSize: pagination.pageSize,
			total: pagination.total,
			showSizeChanger: false,
			showQuickJumper: false
		}"
		size="middle"
		@page-change="onPageChange">
		<template #bodyCell="{ record, column }">
			<template v-if="column.key === 'name'"
				>{{ record.name || record.id.slice(0, 10) }}
				<div>{{ record.urls.length }} 个网址</div></template
			>
			<template v-else-if="column.key === 'schedule'"
				>{{ describeSchedule(record.schedule) }}
				<div>{{ record.timeZone }}</div></template
			>
			<template v-else-if="column.key === 'status'"
				><StatusTag :status="record.status" />
				<div v-if="record.pendingAt">待补跑</div>
				<div v-if="record.lastError">{{ record.lastError }}</div></template
			>
			<template v-else-if="column.key === 'next'">{{
				formatTime(record.nextRunAt, record.timeZone)
			}}</template>
			<a-space v-else-if="column.key === 'actions'" :size="0" wrap>
				<a-button
					size="small"
					type="link"
					:disabled="busy"
					@click="history(record.id)"
					>历史</a-button
				>
				<template v-if="record.status !== 'disabled'">
					<a-button
						size="small"
						v-if="can('run')"
						type="link"
						:disabled="busy"
						@click="run(record.id)"
						>立即执行</a-button
					>
					<template v-if="can('manage')">
						<a-button
							size="small"
							type="link"
							:disabled="busy"
							@click="emit('edit', { plan: record })"
							>编辑</a-button
						>
						<Popconfirm
							:title="
								record.status === 'active'
									? '暂停后续计划？当前批次会继续执行。'
									: '从下次执行时间恢复？暂停期间不补跑。'
							"
							@confirm="
								change(
									record.id,
									record.status === 'active' ? 'pause' : 'resume'
								)
							">
							<a-button size="small" type="link" :disabled="busy">{{
								record.status === "active" ? "暂停" : "恢复"
							}}</a-button>
						</Popconfirm>
						<Popconfirm
							title="永久停用计划？将保留已采集的内容和历史批次。"
							@confirm="change(record.id, 'disable')">
							<a-button size="small" type="link" :disabled="busy" danger
								>停用</a-button
							>
						</Popconfirm>
					</template>
				</template>
			</a-space>
		</template>
	</DataTable>
	<a-drawer
		v-if="selected"
		open
		width="min(950px,100vw)"
		:title="selected.name || '计划历史'"
		@close="selected = undefined">
		<p>
			最近成功 {{ formatTime(selected.lastSuccessAt) }}　最近错过
			{{ formatTime(selected.lastMissedAt) }}
		</p>
		<p>
			下次执行（{{ selected.timeZone }}）
			{{
				selected.nextRuns
					.map(v => formatTime(v, selected?.timeZone))
					.join("、") || "—"
			}}
		</p>
		<BatchHistory
			:can="can"
			:plan-id="selected.id"
			@open="emit('open', $event)" />
	</a-drawer>
</template>
