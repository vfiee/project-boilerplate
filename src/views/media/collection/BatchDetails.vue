<script setup lang="ts">
import DataTable from "@/components/dataTable/index.vue"
import { computed } from "vue"
import { Alert, Popconfirm, Spin } from "ant-design-vue"
import { collectionApi as api } from "@/services/modules/collection"
import type {
	BatchDetail,
	Candidate,
	Permission
} from "@/services/modules/collection/types"
import { useRead, useCommand, usePage, formatTime } from "./useCollection"
import StatusTag from "./StatusTag.vue"
const props = defineProps<{
	id: string
	can: (action: Permission) => boolean
}>()
const emit = defineEmits<{ close: []; changed: [] }>()
const { busy, perform } = useCommand()
const {
	result: items,
	error: itemsError,
	pagination,
	page: itemsPage,
	refresh: reloadItems
} = usePage((page, signal) => api.items(props.id, page, signal))
function onItemsPageChange(nextPage: number) {
	itemsPage.value = nextPage
}
const isRunning = (status: string) =>
	status === "running" || status === "queued"
let initialLoad = true
const {
	result: batch,
	error,
	loading,
	refresh
} = useRead(
	async signal => {
		const data = await api.batch(props.id, signal)
		if (!signal.aborted && !initialLoad) reloadItems()
		initialLoad = false
		return data
	},
	[],
	value => isRunning(value.status)
)
const tasks = computed(() => batch.value?.tasks ?? [])
const taskFields = [
	{ title: "采集地址", key: "url" },
	{ title: "进度", key: "progress", width: 160 },
	{ title: "状态", key: "status", width: 170 },
	{ title: "操作", key: "action", width: 84 }
]
const itemFields = [
	{ title: "来源条目", key: "title" },
	{ title: "类别", key: "kind", width: 80 },
	{ title: "结果", key: "result", width: 106 },
	{ title: "资源任务", key: "media", width: 260 }
]
const kinds: Record<string, string> = {
	track: "歌曲",
	video: "视频",
	artist: "音乐人",
	album: "专辑",
	audio: "音频",
	lyric: "歌词",
	cover: "封面"
}
const reasons: Record<string, string> = {
	invalid_url: "网址格式不正确",
	invalid_cursor: "分页位置异常",
	unsupported_entry: "暂不支持此入口",
	unsupported_content: "暂不支持此内容类型",
	mismatched_entry: "条目与来源不匹配",
	mismatched_song: "歌曲编号与来源不匹配",
	missing_song_title: "缺少歌曲名称",
	invalid_video: "视频资料异常",
	page_too_large: "页面超过读取限制",
	invalid_response: "来源返回格式异常",
	ambiguous_identifier: "无法确定资源编号",
	blocked_address: "不允许访问该地址",
	source_unavailable: "来源暂不可用",
	broker_unavailable: "等待消息队列恢复",
	persistence_failed: "数据保存失败",
	unexpected_empty_page: "来源返回异常空页",
	repeated_page: "分页内容重复",
	host_denied: "网站未获准采集",
	source_disabled: "来源已停用",
	network_error: "连接失败",
	timeout: "连接超时",
	rate_limited: "站点请求受限"
}
function action(id?: string) {
	void perform(async () => {
		if (id) await api.retry(id)
		else await api.stop(props.id)
		refresh()
		emit("changed")
	})
}
</script>
<template>
	<a-drawer
		open
		title="批次详情"
		width="min(880px, 100vw)"
		@close="$emit('close')">
		<template #extra
			><a-space>
				<a-button :loading="loading" @click="refresh">刷新</a-button>
				<Popconfirm
					v-if="batch && isRunning(batch.status) && can('stop')"
					title="停止本批剩余任务？保留已有结果，不影响后续计划。"
					@confirm="action()">
					<a-button danger :disabled="busy">停止本批</a-button>
				</Popconfirm>
			</a-space></template
		>
		<Alert v-if="error" type="error" :message="error" show-icon />
		<Spin v-else-if="!batch" />
		<template v-else>
			<a-space wrap>
				<StatusTag :status="batch.status" />
				<span>{{ formatTime(batch.createdAt) }}</span>
				<span>{{ batch.actorId }}</span>
				<code>{{ id }}</code>
			</a-space>
			<h3>分站进度</h3>
			<DataTable
				size="small"
				:scroll="{ x: 690 }"
				:columns="taskFields"
				:data-source="tasks as BatchDetail['tasks']"
				row-key="taskId"
				:pagination="false">
				<template #bodyCell="{ column, record }">
					<template v-if="column.key === 'url'">
						<div class="wrap">{{ record.url }}</div>
						<div v-if="record.error" class="warning">
							{{ reasons[record.error] ?? record.error }}
						</div>
					</template>
					<template v-else-if="column.key === 'progress'"
						>{{ record.pages }} 页 · {{ record.attempts }} 次
						<div v-if="record.partial">仅覆盖部分内容</div></template
					>
					<template v-else-if="column.key === 'status'"
						><StatusTag :status="record.status" />
						<div v-if="record.nextAttemptAt">
							下次尝试 {{ formatTime(record.nextAttemptAt) }}
						</div></template
					>
					<a-button
						v-else-if="
							can('retry') &&
							['failed', 'stopped'].includes(record.status) &&
							!['invalid_url', 'host_denied'].includes(record.error ?? '')
						"
						type="link"
						:disabled="busy"
						@click="action(record.taskId)"
						>重试</a-button
					>
				</template>
			</DataTable>
			<h3>采集结果</h3>
			<p>
				新增 {{ batch.stats.added }}　更新 {{ batch.stats.updated }}　复用
				{{ batch.stats.unchanged }}　待核验 {{ batch.stats.review }}
			</p>
			<Alert v-if="itemsError" type="error" :message="itemsError" show-icon />
			<DataTable
				v-else
				:scroll="{ x: 690 }"
				:columns="itemFields"
				:pagination="{
					page: pagination.current,
					pageSize: pagination.pageSize,
					total: pagination.total,
					showSizeChanger: false,
					showQuickJumper: false
				}"
				:data-source="(items?.data ?? []) as Candidate[]"
				row-key="sourceItemId"
				size="small"
				@page-change="onItemsPageChange">
				<template #bodyCell="{ column, record }">
					<div v-if="column.key === 'title'" class="wrap">
						<a
							v-if="record.record.sourceUrl.startsWith('https://')"
							:href="record.record.sourceUrl"
							target="_blank"
							rel="noopener noreferrer"
							>{{ record.record.title }}</a
						>
						<span v-else>{{ record.record.title }}</span>
						<div>
							{{ record.record.artists?.join("、") }} {{ record.record.album }}
						</div>
						<small
							>{{ record.record.externalId }} · 版本
							{{ record.revision }}</small
						>
						<div v-if="record.record.relatedTrackId">
							关联歌曲 {{ record.record.relatedTrackId }}
						</div>
						<div v-if="record.record.relatedMvId">
							关联 MV {{ record.record.relatedMvId }}
						</div>
					</div>
					<template v-else-if="column.key === 'kind'">{{
						kinds[record.record.kind] ?? record.record.kind
					}}</template>
					<StatusTag
						v-else-if="column.key === 'result'"
						:status="record.status" />
					<template v-else>
						<div v-for="job in record.resources" :key="job.jobId">
							{{ kinds[job.kind] ?? job.kind }} {{ job.quality }}
							{{ job.externalId }}
							<StatusTag :status="job.status" />
							<a-button
								v-if="
									can('retry') &&
									['failed', 'missing', 'expired'].includes(job.status)
								"
								size="small"
								:disabled="busy"
								type="link"
								@click="action(job.jobId)"
								>重试</a-button
							>
						</div>
						<span v-if="!record.resources.length">暂无资源</span>
					</template>
				</template>
			</DataTable>
		</template>
	</a-drawer>
</template>
<style scoped>
h3 {
	margin: 24px 0 12px;
}
.wrap,
code {
	overflow-wrap: anywhere;
}
.warning {
	color: #cf5b34;
}
</style>
