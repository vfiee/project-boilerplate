import { STORAGE_USERINFO_KEY } from "@/config"
import router from "@/router"
import {
	loginByCredential,
	logoutAllDevices,
	logoutCurrent,
	refreshAuthToken,
	signUp
} from "@/services/modules/auth"
import { fetchUserProfile } from "@/services/modules/user"
import type { UserProfileResponseDto } from "@/services/modules/user/types"
import type {
	AuthLoginRequestDto,
	AuthRoleType,
	AuthSignUpRequestDto,
	AuthTokenResponseDto
} from "@/services/modules/auth/types"
import { getStorage, removeStorage, setStorage } from "@/utils"
import { merge } from "es-toolkit/compat"
import { defineStore } from "pinia"
import { computed, ref } from "vue"

export interface UserInfo extends Partial<
	Omit<UserProfileResponseDto, "roles">
> {
	tokenType?: string
	roleType?: AuthRoleType
	expiresIn?: number
	accessToken?: string
	refreshToken?: string
	userName?: string
	avatar?: string
	roles?: string[]
	roleDetails?: UserProfileResponseDto["roles"]
	[key: string]: unknown
}

export const useAuthStore = defineStore("auth", () => {
	const loginLoading = ref(false)
	const userInfo = ref<UserInfo | undefined>(
		getStorage<UserInfo>(STORAGE_USERINFO_KEY) || undefined
	)

	// getters
	const accessToken = computed(() => userInfo.value?.accessToken || "")
	const refreshToken = computed(() => userInfo.value?.refreshToken || "")
	const roles = computed<string[]>(() => {
		if (userInfo.value?.roleType) return [userInfo.value.roleType]
		return userInfo.value?.roles || []
	})
	const isLogin = computed<boolean>(() => Boolean(accessToken.value))
	const useHeaders = computed(() => ({
		Authorization: isLogin.value ? `Bearer ${accessToken.value}` : ""
	}))

	function persistUserInfo(next?: UserInfo): void {
		userInfo.value = next
		if (next) {
			setStorage(STORAGE_USERINFO_KEY, next)
		} else {
			removeStorage(STORAGE_USERINFO_KEY)
		}
	}

	function applyTokenResponse(
		tokenData: AuthTokenResponseDto,
		extra?: Partial<UserInfo>
	): void {
		persistUserInfo(
			merge({}, userInfo.value, {
				tokenType: tokenData.tokenType,
				roleType: tokenData.roleType,
				expiresIn: tokenData.expiresIn,
				accessToken: tokenData.accessToken,
				refreshToken: tokenData.refreshToken,
				roles: [tokenData.roleType],
				...extra
			})
		)
	}

	const update = (updateUserinfo: Partial<UserInfo>): void => {
		persistUserInfo(merge({}, userInfo.value, updateUserinfo))
	}

	const remove = (): void => {
		persistUserInfo(undefined)
	}

	const clearAndRedirect = (): void => {
		remove()
		if (router.currentRoute.value.path !== "/login") {
			router.replace("/login")
		}
	}

	function applyProfile(profile: UserProfileResponseDto): void {
		const { roles: roleDetails, ...restProfile } = profile
		const avatar =
			profile.avatarUrl ||
			profile.photo?.completedUrl ||
			profile.photo?.cdnUrl ||
			""
		update({
			...restProfile,
			roleDetails,
			userName: profile.name || profile.username,
			avatar
		})
	}

	async function fetchProfile(): Promise<void> {
		try {
			const profile = await fetchUserProfile()
			applyProfile(profile)
		} catch {
			// 登录主流程不因拉取资料失败而中断
		}
	}

	async function login(payload: AuthLoginRequestDto): Promise<void> {
		loginLoading.value = true
		try {
			const tokenData = await loginByCredential(payload)
			applyTokenResponse(tokenData, {
				email: payload.email,
				userName: payload.email
			})
			await fetchProfile()
		} finally {
			loginLoading.value = false
		}
	}

	async function register(payload: AuthSignUpRequestDto): Promise<void> {
		loginLoading.value = true
		try {
			await signUp(payload)
		} finally {
			loginLoading.value = false
		}
	}

	async function refresh(): Promise<string> {
		const tokenData = await refreshAuthToken()
		applyTokenResponse(tokenData)
		return tokenData.accessToken
	}

	const logout = async (): Promise<void> => {
		try {
			if (isLogin.value) {
				await logoutCurrent()
			}
		} catch {
			// 无论服务端是否返回异常，均清理本地会话并跳回登录页
		} finally {
			clearAndRedirect()
		}
	}

	const logoutAll = async (): Promise<void> => {
		try {
			if (isLogin.value) {
				await logoutAllDevices()
			}
		} catch {
			// 无论服务端是否返回异常，均清理本地会话并跳回登录页
		} finally {
			clearAndRedirect()
		}
	}

	return {
		loginLoading,
		userInfo,
		accessToken,
		refreshToken,
		roles,
		isLogin,
		useHeaders,
		update,
		remove,
		clearAndRedirect,
		login,
		register,
		refresh,
		applyProfile,
		fetchProfile,
		logout,
		logoutAll
	}
})
