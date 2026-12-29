<script setup lang="ts">
import { useAntdForm, useUpload } from "@/hooks"
import { fetchUserProfile, updateUserProfile } from "@/services/modules/user"
import type {
	UserGender,
	UserProfileResponseDto
} from "@/services/modules/user/types"
import { useAuthStore } from "@/stores"
import { Icon } from "@iconify/vue"
import type { UploadProps } from "ant-design-vue"
import type { Rule } from "ant-design-vue/es/form"
import { computed, onMounted, reactive, ref } from "vue"

defineOptions({
	name: "UserProfile"
})

const ALLOWED_MIME = ["image/jpg", "image/jpeg", "image/png", "image/webp"]
const MAX_AVATAR_SIZE = 5 * 1024 * 1024

const authStore = useAuthStore()
const { formRef, validate } = useAntdForm()

const loading = ref(false)
const saving = ref(false)
const profile = ref<UserProfileResponseDto | null>(null)

const {
	uploading,
	progress: uploadProgress,
	validateFile,
	upload: uploadAvatar
} = useUpload({
	biz: "avatar",
	allowedMimeTypes: ALLOWED_MIME,
	maxSize: MAX_AVATAR_SIZE
})

const model = reactive<{
	name: string
	country: string
	gender: UserGender
	avatarUrl: string
}>({
	name: "",
	country: "",
	gender: "MALE",
	avatarUrl: ""
})

const avatarPreview = computed(
	() =>
		model.avatarUrl.trim() ||
		profile.value?.photo?.completedUrl ||
		profile.value?.photo?.cdnUrl ||
		authStore.userInfo?.avatar ||
		""
)

const rules: Record<string, Rule[]> = {
	name: [{ required: true, message: "请输入姓名/昵称" }],
	gender: [{ required: true, message: "请选择性别" }]
}

const genderOptions: Array<{ label: string; value: UserGender }> = [
	{ label: "男", value: "MALE" },
	{ label: "女", value: "FEMALE" }
]

const statusLabelMap = {
	ACTIVE: { text: "正常", color: "success" },
	INACTIVE: { text: "未激活", color: "default" },
	BLOCKED: { text: "已封禁", color: "error" }
} as const

async function loadProfile() {
	loading.value = true
	try {
		const data = await fetchUserProfile()
		profile.value = data
		const avatar = data.photo?.completedUrl || data.photo?.cdnUrl || ""
		model.name = data.name || ""
		model.country = data.country || ""
		model.gender = data.gender || "MALE"
		model.avatarUrl = avatar
		authStore.update({
			name: data.name,
			userName: data.name || data.username,
			email: data.email,
			avatar
		})
	} finally {
		loading.value = false
	}
}

const beforeUpload: UploadProps["beforeUpload"] = file => validateFile(file)

const handleAvatarUpload: UploadProps["customRequest"] = async options => {
	const file = options.file as File
	try {
		const { url } = await uploadAvatar(file)
		if (!url) {
			throw new Error("上传成功但未返回头像地址")
		}
		model.avatarUrl = url
		await updateUserProfile({ avatarUrl: url })
		window.$message?.success("头像已更新")
		await loadProfile()
		options.onSuccess?.({}, new XMLHttpRequest())
	} catch (error) {
		options.onError?.(error as Error)
	}
}

async function handleSubmit() {
	await validate()
	saving.value = true
	try {
		await updateUserProfile({
			name: model.name.trim(),
			country: model.country.trim() || undefined,
			gender: model.gender,
			avatarUrl: model.avatarUrl.trim() || undefined
		})
		window.$message?.success("个人信息已更新")
		await loadProfile()
	} finally {
		saving.value = false
	}
}

onMounted(() => {
	loadProfile()
})
</script>

<template>
	<div class="p-16px">
		<ACard title="个人中心" :loading="loading" class="max-w-720px">
			<div class="mb-24px flex items-center gap-16px">
				<AAvatar :src="avatarPreview || undefined" :size="64">
					<template #icon>
						<Icon icon="ph:user-circle" class="text-40px" />
					</template>
				</AAvatar>
				<div class="flex flex-col gap-8px">
					<AUpload
						accept=".jpg,.jpeg,.png,.webp,image/jpg,image/jpeg,image/png,image/webp"
						:show-upload-list="false"
						:before-upload="beforeUpload"
						:custom-request="handleAvatarUpload">
						<AButton :loading="uploading">
							<template #icon>
								<Icon icon="ph:upload-simple" class="mr-4px" />
							</template>
							{{ uploading ? `上传中 ${uploadProgress}%` : "更换头像" }}
						</AButton>
					</AUpload>
					<span class="text-12px text-gray-500">
						通过 7006 公共存储预签名直传（支持 JPG / PNG / WEBP，≤ 5MB）
					</span>
				</div>
			</div>

			<ADescriptions
				v-if="profile"
				:column="2"
				size="small"
				bordered
				class="mb-24px">
				<ADescriptionsItem label="用户名">
					{{ profile.username || "-" }}
				</ADescriptionsItem>
				<ADescriptionsItem label="邮箱">
					{{ profile.email || "-" }}
				</ADescriptionsItem>
				<ADescriptionsItem label="状态">
					<ATag :color="statusLabelMap[profile.status]?.color">
						{{ statusLabelMap[profile.status]?.text || profile.status }}
					</ATag>
				</ADescriptionsItem>
				<ADescriptionsItem label="注册来源">
					{{ profile.signUpFrom || "-" }}
				</ADescriptionsItem>
				<ADescriptionsItem label="手机号">
					{{
						profile.mobileNumber?.number
							? `${profile.mobileNumber.countryCode || ""} ${profile.mobileNumber.number}`
							: "-"
					}}
				</ADescriptionsItem>
				<ADescriptionsItem label="邮箱验证">
					{{ profile.verification?.email ? "已验证" : "未验证" }}
				</ADescriptionsItem>
			</ADescriptions>

			<AForm
				ref="formRef"
				:model="model"
				:rules="rules"
				layout="vertical"
				class="max-w-420px">
				<AFormItem label="头像 URL" name="avatarUrl">
					<AInput
						v-model:value="model.avatarUrl"
						placeholder="上传后自动回填，也可手动输入" />
				</AFormItem>
				<AFormItem label="姓名 / 昵称" name="name">
					<AInput v-model:value="model.name" placeholder="请输入姓名/昵称" />
				</AFormItem>
				<AFormItem label="性别" name="gender">
					<ARadioGroup v-model:value="model.gender" :options="genderOptions" />
				</AFormItem>
				<AFormItem label="国家 / 地区" name="country">
					<AInput v-model:value="model.country" placeholder="可选，如 CN" />
				</AFormItem>
				<AFormItem>
					<ASpace>
						<AButton type="primary" :loading="saving" @click="handleSubmit">
							保存修改
						</AButton>
						<AButton @click="loadProfile">重置</AButton>
					</ASpace>
				</AFormItem>
			</AForm>
		</ACard>
	</div>
</template>
