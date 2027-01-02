<script setup lang="ts">
import { Alert, Popconfirm, Spin, Empty } from "ant-design-vue"
import { computed } from "vue"
import { useClipboard } from "@vueuse/core"
import { collectionApi as api } from "@/services/modules/collection"
import type { Permission, Source } from "@/services/modules/collection/types"
import { useCommand, useRead } from "./useCollection"
defineProps<{ can: (action: Permission) => boolean }>()
const { result, error, loading, refresh } = useRead(api.sources)
const { busy, perform } = useCommand()
const reasons: Record<NonNullable<Source["restriction"]>, string> = {
	pending_review: "站点仍待核验，暂不开放采集",
	link_only: "仅登记网站链接，暂无可用采集入口",
	https_required: "缺少安全的 HTTPS 入口",
	not_configured: "尚未加入服务端允许采集的名单"
}
const enabled = computed(
	() => result.value?.filter(s => s.enabled && !s.restriction) ?? []
)
const entries = computed(() => [
	...new Set(enabled.value.flatMap(s => (s.entry ? [s.entry] : [])))
])
const { copy } = useClipboard({ legacy: true })
async function copyEntries(urls: string[]) {
	try {
		await copy(urls.join("\n"))
		window.$message?.success(`已复制 ${urls.length} 个入口，可粘贴到批量采集`)
	} catch {
		window.$message?.error("复制失败，请手动复制采集入口")
	}
}
const update = (source: Source) =>
	perform(async () => {
		await api.changeSource(source)
		refresh()
	})
</script>
<template>
	<div class="toolbar">
		<strong
			>已登记来源
			<span v-if="result"
				>· 已启用 {{ enabled.length }} / {{ result.length }}</span
			></strong
		>
		<a-space wrap>
			<a-button :loading="loading" @click="refresh">刷新来源</a-button>
			<a-button
				type="primary"
				:disabled="busy || loading || !entries.length"
				@click="copyEntries(entries)"
				>复制已启用入口（{{ entries.length }}）</a-button
			>
		</a-space>
	</div>
	<Alert v-if="error" type="error" :message="error" show-icon />
	<Spin v-else-if="!result" />
	<Empty v-else-if="!result.length" description="服务端尚未配置采集来源" />
	<div v-for="s in result" :key="s.host" class="source">
		<div class="details">
			<a-space wrap>
				<a-tag
					:color="s.restriction ? 'warning' : s.enabled ? 'success' : 'default'"
					>{{ s.restriction ? "受限" : s.enabled ? "已启用" : "已停用" }}</a-tag
				>
				<strong>{{ s.name || s.host }}</strong>
				<span v-if="s.name">{{ s.host }}</span>
			</a-space>
			<div v-if="s.entry" class="entry">
				{{ s.entry }}
				<a-button size="small" type="link" @click="copyEntries([s.entry])"
					>复制入口</a-button
				>
			</div>
			<div v-if="s.restriction" class="reason">
				{{ reasons[s.restriction] }}
			</div>
		</div>
		<Popconfirm
			v-if="!s.restriction && can('manage')"
			:title="
				s.enabled
					? '停用后将阻止该站点的新请求，不影响已采集内容。'
					: '允许采集任务重新访问此站点？'
			"
			@confirm="update(s)">
			<a-button :danger="s.enabled" :disabled="busy" size="small">{{
				s.enabled ? "停用来源" : "启用来源"
			}}</a-button>
		</Popconfirm>
	</div>
</template>
<style scoped>
.source {
	display: flex;
	justify-content: space-between;
	gap: 10px;
	align-items: center;
	padding: 12px 0;
	flex-wrap: wrap;
	overflow-wrap: anywhere;
	border-bottom: 1px solid #80808026;
}
.details {
	min-width: 0;
}
.entry,
.reason {
	margin-top: 4px;
	font-size: 13px;
}
.reason {
	opacity: 0.75;
}
</style>
