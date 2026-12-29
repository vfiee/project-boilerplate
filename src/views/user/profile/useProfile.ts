import { useUpload } from "@/hooks"
import { fetchUserProfile, updateUserProfile } from "@/services/modules/user"
import type {
	UserGender,
	UserProfileResponseDto
} from "@/services/modules/user/types"
import { useAuthStore } from "@/stores"
import { computed, onMounted, reactive, ref } from "vue"

const ALLOWED_AVATAR_MIME = [
	"image/jpg",
	"image/jpeg",
	"image/png",
	"image/webp"
]
const MAX_AVATAR_SIZE = 5 * 1024 * 1024

export interface ProfileFormModel {
	name: string
	country: string
	gender: UserGender
	avatarUrl: string
}

export function useProfile() {
	const authStore = useAuthStore()

	const loading = ref(false)
	const saving = ref(false)
	const profile = ref<UserProfileResponseDto | null>(null)

	const model = reactive<ProfileFormModel>({
		name: "",
		country: "",
		gender: "MALE",
		avatarUrl: ""
	})

	const {
		uploading,
		progress: uploadProgress,
		validateFile,
		upload: uploadAvatarFile
	} = useUpload({
		biz: "avatar",
		allowedMimeTypes: ALLOWED_AVATAR_MIME,
		maxSize: MAX_AVATAR_SIZE
	})

	const avatarPreview = computed(
		() =>
			model.avatarUrl.trim() ||
			profile.value?.avatarUrl ||
			profile.value?.photo?.completedUrl ||
			profile.value?.photo?.cdnUrl ||
			authStore.userInfo?.avatar ||
			""
	)

	function syncAuthStore(data: UserProfileResponseDto, avatar: string): void {
		authStore.update({
			name: data.name,
			userName: data.name || data.username,
			email: data.email,
			avatar
		})
	}

	async function loadProfile(): Promise<void> {
		loading.value = true
		try {
			const data = await fetchUserProfile()
			const avatar =
				data.avatarUrl || data.photo?.completedUrl || data.photo?.cdnUrl || ""
			profile.value = data
			model.name = data.name || ""
			model.country = data.country || ""
			model.gender = data.gender || "MALE"
			model.avatarUrl = avatar
			syncAuthStore(data, avatar)
		} finally {
			loading.value = false
		}
	}

	async function saveProfile(): Promise<void> {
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

	async function updateAvatar(file: File): Promise<void> {
		const { url } = await uploadAvatarFile(file)
		if (!url) {
			throw new Error("上传成功但未返回头像地址")
		}
		model.avatarUrl = url
		await updateUserProfile({ avatarUrl: url })
		window.$message?.success("头像已更新")
		await loadProfile()
	}

	onMounted(() => {
		loadProfile()
	})

	return {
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
	}
}
