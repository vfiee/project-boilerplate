<script setup lang="ts">
import type { UserProfileResponseDto } from "@/services/modules/user/types"

defineOptions({
	name: "ProfileDescriptions"
})

defineProps<{
	profile: UserProfileResponseDto
}>()

const statusLabelMap = {
	ACTIVE: { text: "正常", color: "success" },
	INACTIVE: { text: "未激活", color: "default" },
	BLOCKED: { text: "已封禁", color: "error" }
} as const
</script>

<template>
	<ADescriptions :column="2" size="small" bordered class="mb-24px">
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
</template>
