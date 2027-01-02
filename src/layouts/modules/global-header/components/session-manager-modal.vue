<script setup lang="ts">
import {
	fetchCurrentSession,
	fetchSessionList,
	revokeSession
} from "@/services/modules/auth"
import type { SessionItemDto } from "@/services/modules/auth/types"
import dayjs from "dayjs"
import { ref, watch } from "vue"

defineOptions({
	name: "SessionManagerModal"
})

const open = defineModel<boolean>("open", { default: false })

const loading = ref(false)
const revokingId = ref("")
const currentSession = ref<SessionItemDto | null>(null)
const sessions = ref<SessionItemDto[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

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

async function loadData(targetPage = page.value) {
	loading.value = true
	try {
		const [current, listRes] = await Promise.all([
			fetchCurrentSession().catch(() => null),
			fetchSessionList({ page: targetPage, perPage: pageSize.value })
		])
		currentSession.value = current
		sessions.value = Array.isArray(listRes?.data) ? listRes.data : []
		total.value =
			listRes?._metadata?.pagination?.total ??
			listRes?._pagination?.total ??
			sessions.value.length
		page.value = targetPage
	} catch {
		// Error toast is handled by the axios response interceptor
	} finally {
		loading.value = false
	}
}

async function handleRevoke(item: SessionItemDto) {
	revokingId.value = item._id
	try {
		await revokeSession(item._id)
		window.$message?.success("已撤销该设备会话")
		await loadData(page.value)
	} catch {
		// Error toast is handled by the axios response interceptor
	} finally {
		revokingId.value = ""
	}
}

function handlePageChange(nextPage: number) {
	void loadData(nextPage)
}

watch(open, visible => {
	if (visible) {
		void loadData(1)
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
		<div class="flex flex-col gap-12px">
			<div class="flex-y-center justify-between">
				<span class="text-13px opacity-72">
					共 {{ total }} 条会话记录
					<template v-if="currentSession">
						· 当前设备 IP：{{ currentSession.ip }}
					</template>
				</span>
				<AButton size="small" :loading="loading" @click="loadData(page)">
					刷新
				</AButton>
			</div>

			<ATable
				row-key="_id"
				size="small"
				:loading="loading"
				:data-source="sessions"
				:pagination="{
					current: page,
					pageSize,
					total,
					showSizeChanger: false,
					onChange: handlePageChange
				}"
				:scroll="{ x: 720 }">
				<ATableColumn title="状态" key="status" :width="140">
					<template #default="{ record }">
						<ASpace :size="4">
							<ATag :color="record.status === 'ACTIVE' ? 'green' : 'default'">
								{{ record.status }}
							</ATag>
							<ATag v-if="isCurrent(record)" color="blue">当前设备</ATag>
						</ASpace>
					</template>
				</ATableColumn>
				<ATableColumn title="IP 地址" data-index="ip" :width="130" />
				<ATableColumn title="设备 / UserAgent" key="userAgent" ellipsis>
					<template #default="{ record }">
						<ATooltip :title="record.userAgent || '-'">
							<span>{{ record.userAgent || "-" }}</span>
						</ATooltip>
					</template>
				</ATableColumn>
				<ATableColumn title="过期时间" key="expiredAt" :width="165">
					<template #default="{ record }">
						{{ formatTime(record.expiredAt) }}
					</template>
				</ATableColumn>
				<ATableColumn title="操作" key="action" :width="90" fixed="right">
					<template #default="{ record }">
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
				</ATableColumn>
			</ATable>
		</div>
	</AModal>
</template>
