<script setup lang="ts">
defineOptions({
	name: "CrudPage"
})

withDefaults(
	defineProps<{
		title?: string
		bordered?: boolean
	}>(),
	{
		title: "",
		bordered: false
	}
)
</script>

<template>
	<div class="flex flex-col gap-16px min-w-0">
		<ACard v-if="$slots.search" :bordered="bordered" size="small">
			<slot name="search" />
		</ACard>

		<ACard :title="title || undefined" :bordered="bordered">
			<template v-if="$slots.extra" #extra>
				<slot name="extra" />
			</template>
			<slot />
		</ACard>
	</div>
</template>
