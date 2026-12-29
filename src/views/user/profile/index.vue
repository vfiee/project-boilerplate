<script setup lang="ts">
import ProfileAvatar from "./components/profile-avatar.vue"
import ProfileDescriptions from "./components/profile-descriptions.vue"
import ProfileForm from "./components/profile-form.vue"
import { useProfile } from "./useProfile"

defineOptions({
	name: "UserProfile"
})

const {
	loading,
	saving,
	uploading,
	uploadProgress,
	profile,
	model,
	avatarPreview,
	validateFile,
	loadProfile,
	saveProfile,
	updateAvatar
} = useProfile()
</script>

<template>
	<div class="p-16px">
		<ACard title="个人中心" :loading="loading" class="max-w-720px">
			<ProfileAvatar
				:src="avatarPreview"
				:uploading="uploading"
				:progress="uploadProgress"
				:validate-file="validateFile"
				:upload="updateAvatar" />
			<ProfileDescriptions v-if="profile" :profile="profile" />
			<ProfileForm
				v-model="model"
				:saving="saving"
				@submit="saveProfile"
				@reset="loadProfile" />
		</ACard>
	</div>
</template>
