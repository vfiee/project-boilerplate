<script setup lang="ts">
import { Icon } from "@iconify/vue"
import type { UploadProps } from "ant-design-vue"

defineOptions({
	name: "ProfileAvatar"
})

interface Props {
	src?: string
	uploading?: boolean
	progress?: number
	validateFile: (file: File) => boolean
	upload: (file: File) => Promise<void>
}

const props = withDefaults(defineProps<Props>(), {
	src: "",
	uploading: false,
	progress: 0
})

const beforeUpload: UploadProps["beforeUpload"] = file =>
	props.validateFile(file)

const handleCustomRequest: UploadProps["customRequest"] = async options => {
	try {
		await props.upload(options.file as File)
		options.onSuccess?.({}, new XMLHttpRequest())
	} catch (error) {
		options.onError?.(error as Error)
	}
}
</script>

<template>
	<div class="mb-24px flex items-center gap-16px">
		<AAvatar :src="src || undefined" :size="64">
			<template #icon>
				<Icon icon="ph:user-circle" class="text-40px" />
			</template>
		</AAvatar>
		<div class="flex flex-col gap-8px">
			<AUpload
				accept=".jpg,.jpeg,.png,.webp,image/jpg,image/jpeg,image/png,image/webp"
				:show-upload-list="false"
				:before-upload="beforeUpload"
				:custom-request="handleCustomRequest">
				<AButton :loading="uploading">
					<template #icon>
						<Icon icon="ph:upload-simple" class="mr-4px" />
					</template>
					{{ uploading ? `上传中 ${progress}%` : "更换头像" }}
				</AButton>
			</AUpload>
			<span class="text-12px text-gray-500">
				支持 JPG / PNG / WEBP，大小不超过 5MB
			</span>
		</div>
	</div>
</template>
