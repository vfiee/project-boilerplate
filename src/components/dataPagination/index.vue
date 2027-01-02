<script setup lang="ts">
defineOptions({
	name: "DataPagination"
})

const props = withDefaults(
	defineProps<{
		page: number
		pageSize: number
		total: number
		disabled?: boolean
		showSizeChanger?: boolean
		showQuickJumper?: boolean
		pageSizeOptions?: string[]
	}>(),
	{
		disabled: false,
		showSizeChanger: true,
		showQuickJumper: true,
		pageSizeOptions: () => ["10", "20", "50", "100"]
	}
)

const emit = defineEmits<{
	change: [page: number, pageSize: number]
}>()

function onChange(nextPage: number, nextPageSize: number) {
	emit("change", nextPage, nextPageSize)
}
</script>

<template>
	<div class="flex flex-wrap items-center justify-between gap-12px pt-16px">
		<span class="text-13px opacity-72">共 {{ props.total }} 条</span>
		<APagination
			:current="props.page"
			:page-size="props.pageSize"
			:total="props.total"
			:disabled="props.disabled"
			:show-size-changer="props.showSizeChanger"
			:show-quick-jumper="props.showQuickJumper"
			:page-size-options="props.pageSizeOptions"
			@change="onChange" />
	</div>
</template>
