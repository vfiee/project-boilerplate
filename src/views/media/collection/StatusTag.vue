<script setup lang="ts">
defineProps<{ status: string }>()
const labels: Record<string, [string, string]> = {
	queued: ["排队中", "default"],
	running: ["执行中", "processing"],
	completed: ["已完成", "success"],
	partial: ["部分完成", "warning"],
	failed: ["失败", "error"],
	stopped: ["已停止", "default"],
	active: ["已启用", "success"],
	paused: ["已暂停", "warning"],
	disabled: ["已停用", "default"],
	added: ["新增", "success"],
	updated: ["更新", "processing"],
	unchanged: ["已复用", "default"],
	review: ["待核验", "warning"],
	pending: ["待处理", "default"],
	processing: ["处理中", "processing"],
	missing: ["缺失", "warning"],
	expired: ["已过期", "warning"],
	blocked: ["受限", "error"],
	ready: ["已就绪", "success"],
	retry: ["待重试", "warning"],
	waiting: ["等待中", "warning"],
	sent: ["已投递", "processing"]
}
</script>
<template>
	<a-tag :color="labels[status]?.[1]">{{
		labels[status]?.[0] ?? status
	}}</a-tag>
</template>
