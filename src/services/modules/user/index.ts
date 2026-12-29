import { axios } from "../../axios"
import type {
	UserProfileResponseDto,
	UserUpdateProfileRequestDto
} from "./types"

export * from "./types"

/** 获取当前用户简介 */
export function fetchUserProfile(): Promise<UserProfileResponseDto> {
	return axios.get("/user/profile", {
		module: "auth"
	})
}

/** 更新当前用户简介（含 avatarUrl） */
export function updateUserProfile(
	data: UserUpdateProfileRequestDto
): Promise<void> {
	return axios.put("/user/profile/update", data, {
		module: "auth"
	})
}
