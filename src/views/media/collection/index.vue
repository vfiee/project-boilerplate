<script setup lang="ts">
import { computed, shallowRef } from "vue"
import { useRouter, useRoute } from "vue-router"
import { Alert, Tabs, TabPane, Spin, Textarea } from "ant-design-vue"
import { collectionApi as api } from "@/services/modules/collection"
import type {
	Permission,
	PlanDraft,
	RunResult
} from "@/services/modules/collection/types"
import { parseUrls, useCommand, useRead, useRequestId } from "./useCollection"
import BatchHistory from "./BatchHistory.vue"
import BatchDetails from "./BatchDetails.vue"
import PlanPanel from "./PlanPanel.vue"
import PlanEditor from "./PlanEditor.vue"
import SourcePanel from "./SourcePanel.vue"

const router = useRouter()
const route = useRoute()
const { result: access, loading, error, refresh } = useRead(api.capabilities)
const can = (action: Permission) =>
	Boolean(access.value?.enabled && access.value.permissions.includes(action))
const tab = computed(() =>
	route.query.section === "plans"
		? "plans"
		: route.query.section === "sources"
			? "sources"
			: "batches"
)
const currentBatch = computed(() =>
	typeof route.query.batch === "string" ? route.query.batch : ""
)
const textarea = shallowRef("")
const input = computed(() => parseUrls(textarea.value))
const urls = computed(() => [...new Set(input.value)])
const draft = shallowRef<PlanDraft>()
const { busy, perform } = useCommand()
const key = useRequestId()
const revision = shallowRef(0)
function navigate(section: string, batch?: string) {
	void router.replace({ query: { section, batch } })
}
function openResult(result: RunResult) {
	if (result.reused) window.$message?.info("已打开原有批次")
	revision.value++
	navigate("batches", result.batchId)
}
function collect() {
	const entries = urls.value
	void perform(async () => {
		const result = await api.start(entries, key.get(entries))
		key.clear()
		textarea.value = ""
		openResult(result)
	})
}
function saved() {
	draft.value = undefined
	revision.value++
	navigate("plans")
}
</script>

<template>
	<div class="collection">
		<a-card title="媒体采集" :bordered="false">
			<template #extra
				><a-button @click="refresh" :loading="loading"
					>刷新权限</a-button
				></template
			>
			<Alert v-if="error" type="error" :message="error" show-icon />
			<Spin v-else-if="!access" />
			<Alert
				v-else-if="!access.permissions.includes('read')"
				type="warning"
				message="无采集查看权限"
				show-icon />
			<template v-else>
				<Alert
					v-if="!access.enabled"
					type="warning"
					message="采集服务未启用，当前仅可查看记录。"
					show-icon />
				<Tabs :active-key="tab" @change="navigate(String($event))">
					<TabPane key="batches" tab="批量采集" />
					<TabPane key="plans" tab="定时采集" />
					<TabPane key="sources" tab="来源管理" />
				</Tabs>
				<template v-if="tab === 'batches'">
					<div v-if="can('run') || can('manage')" class="entry">
						<label for="collection-urls">网站地址</label>
						<Textarea
							id="collection-urls"
							v-model:value="textarea"
							:disabled="busy"
							:auto-size="{ minRows: 4, maxRows: 9 }"
							placeholder="粘贴网站、专辑、歌单或单曲详情页的 HTTPS 地址，每行一个，最多 100 个" />
						<div class="entry-footer">
							<span
								>已填写 {{ urls.length }} 个网址<span
									v-if="input.length > urls.length"
									>，已忽略 {{ input.length - urls.length }} 个重复项</span
								>
								· 采集结果需人工核验后发布</span
							>
							<a-space wrap>
								<a-button
									v-if="can('manage')"
									:disabled="busy || !urls.length || urls.length > 100"
									@click="draft = { urls }"
									>开启定时</a-button
								>
								<a-button
									v-if="can('run')"
									:disabled="!urls.length || urls.length > 100"
									:loading="busy"
									type="primary"
									@click="collect"
									>开始采集</a-button
								>
							</a-space>
						</div>
					</div>
					<BatchHistory
						:key="revision"
						@open="navigate('batches', $event)"
						@schedule="draft = { batchId: $event }"
						:can="can" />
				</template>
				<PlanPanel
					v-else-if="tab === 'plans'"
					:key="revision"
					:can="can"
					@edit="draft = $event"
					@run="openResult"
					@open="navigate('plans', $event)" />
				<SourcePanel v-else :can="can" />
				<BatchDetails
					v-if="currentBatch"
					:key="currentBatch"
					:id="currentBatch"
					:can="can"
					@close="navigate(tab)"
					@changed="revision++" />
				<PlanEditor
					v-if="draft && can('manage')"
					:draft="draft"
					@saved="saved"
					@close="draft = undefined" />
			</template>
		</a-card>
	</div>
</template>

<style scoped>
.collection {
	min-width: 0;
}
.entry {
	display: grid;
	gap: 12px;
	margin: 0 0 28px;
}
.entry-footer,
.collection :deep(.toolbar) {
	display: flex;
	gap: 12px;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
}
.entry-footer > span {
	opacity: 0.72;
	font-size: 13px;
}
.collection :deep(.toolbar) {
	margin: 0 0 14px;
}
.collection :deep(.toolbar strong) {
	font-size: 16px;
}
</style>
