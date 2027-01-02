<script setup lang="ts">
import DataTable from "@/components/dataTable/index.vue"
import { useTable } from "@/hooks"
import {
	fetchCurrentSession,
	fetchSessionList,
	revokeSession
} from "@/services/modules/auth"
import type { SessionItemDto } from "@/services/modules/auth/types"
import type { TableColumnsType } from "ant-design-vue"
import dayjs from "dayjs"
import { ref, watch } from "vue"

defineOptions({
	name: "SessionManagerModal"
})

const open = defineModel<boolean>("open", { default: false })

const revokingId = ref("")
const currentSession = ref<SessionItemDto | null>(null)

const {
	data: sessions,
	loading,
	pagination,
	refresh,
	handlePageChange
} = useTable<SessionItemDto>({
	immediate: false,
	fetcher: (query, signal) =>
		fetchSessionList({ page: query.page, perPage: query.perPage }, signal)
})

const columns: TableColumnsType<SessionItemDto> = [
	{ title: "状态", key: "status", width: 140 },
	{ title: "IP 地址", dataIndex: "ip", width: 130 },
	{ title: "设备 / UserAgent", key: "userAgent", ellipsis: true },
	{ title: "过期时间", key: "expiredAt", width: 165 },
	{ title: "操作", key: "action", width: 90, fixed: "right" }
]

function formatTime(value?: string): string {
	if (!value) return "-"
	const parsed = dayjs(value)
	return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : value
}

function isCurrent(item: SessionItemDto): boolean {
	return Boolean(
		currentSession.value?._id && item._id === currentSession.value._id
	)
}

async function loadAll(resetPage = false) {
	currentSession.value = await fetchCurrentSession().catch(() => null)
	if (resetPage) {
		await handlePageChange(1)
	} else {
		await refresh()
	}
}

async function handleRevoke(item: SessionItemDto) {
	revokingId.value = item._id
	try {
		await revokeSession(item._id)
		window.$message?.success("已撤销该设备会话")
		await refresh()
	} catch {
		// Error toast is handled by the axios response interceptor
	} finally {
		revokingId.value = ""
	}
}

watch(open, visible => {
	if (visible) {
		void loadAll(true)
	}
})
</script>

<template>
	<AModal
		v-model:open="open"
		title="设备会话管理"
		:width="820"
		:footer="null"
		destroy-on-close>
		<DataTable
			row-key="_id"
			size="small"
			:columns="columns"
			:data-source="sessions"
			:loading="loading"
			:pagination="pagination"
			:scroll="{ x: 720 }"
			@page-change="handlePageChange">
			<template #toolbar>
				<span v-if="currentSession" class="text-13px opacity-72">
					当前设备 IP：{{ currentSession.ip }}
				</span>
			</template>
			<template #toolbarExtra>
				<AButton size="small" :loading="loading" @click="loadAll(false)">
					刷新
				</AButton>
			</template>
			<template #bodyCell="{ column, record }">
				<ASpace v-if="column.key === 'status'" :size="4">
					<ATag :color="record.status === 'ACTIVE' ? 'green' : 'default'">
						{{ record.status }}
					</ATag>
					<ATag v-if="isCurrent(record)" color="blue">当前设备</ATag>
				</ASpace>

				<ATooltip
					v-else-if="column.key === 'userAgent'"
					:title="record.userAgent || '-'">
					<span>{{ record.userAgent || "-" }}</span>
				</ATooltip>

				<template v-else-if="column.key === 'expiredAt'">
					{{ formatTime(record.expiredAt) }}
				</template>

				<template v-else-if="column.key === 'action'">
					<APopconfirm
						v-if="record.status === 'ACTIVE' && !isCurrent(record)"
						title="确认撤销该设备的登录会话？"
						ok-text="确认"
						cancel-text="取消"
						@confirm="handleRevoke(record)">
						<AButton
							type="link"
							danger
							size="small"
							:loading="revokingId === record._id">
							撤销
						</AButton>
					</APopconfirm>
					<span v-else class="text-12px opacity-45">—</span>
				</template>
			</template>
		</DataTable>
	</AModal>
</template>
