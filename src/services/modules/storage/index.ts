import { axios } from "../../axios"
import type {
	StorageBatchUrlRequestDto,
	StorageBiz,
	StorageCheckRequestDto,
	StorageCheckResultDto,
	StorageCompleteRequestDto,
	StorageFileMetaDto,
	StorageFileUrlDto,
	StorageMultipartAbortRequestDto,
	StorageMultipartCompleteRequestDto,
	StorageMultipartInitRequestDto,
	StorageMultipartInitResultDto,
	StorageMultipartPartETagDto,
	StorageMultipartPartsPresignRequestDto,
	StorageMultipartPresignedPartDto,
	StoragePresignRequestDto,
	StoragePresignResultDto
} from "./types"

export * from "./types"

/** 上传前检查 / SHA-256 秒传检测 */
export function checkStorageUpload(
	data: StorageCheckRequestDto
): Promise<StorageCheckResultDto> {
	return axios.post("/storage/check", data, {
		module: "storage"
	})
}

/** 签发单文件预签名 PUT 直传地址 */
export function presignUploadFile(
	data: StoragePresignRequestDto
): Promise<StoragePresignResultDto> {
	return axios.post("/storage/presign", data, {
		module: "storage"
	})
}

/** 确认单文件预签名直传完成（headObject 校验） */
export function completePresignUpload(
	data: StorageCompleteRequestDto
): Promise<StorageFileUrlDto> {
	return axios.post("/storage/presign/complete", data, {
		module: "storage"
	})
}

/** 查询文件元信息 */
export function fetchStorageFileMeta(
	fileId: string
): Promise<StorageFileMetaDto> {
	return axios.get(`/storage/files/${fileId}`, {
		module: "storage"
	})
}

/** 获取单个文件访问 URL（公开永久 / 私有签名） */
export function fetchStorageFileUrl(
	fileId: string
): Promise<StorageFileUrlDto> {
	return axios.get(`/storage/files/${fileId}/url`, {
		module: "storage"
	})
}

/** 批量换取文件访问 URL */
export function fetchStorageBatchUrls(
	data: StorageBatchUrlRequestDto
): Promise<StorageFileUrlDto[] | Record<string, string | StorageFileUrlDto>> {
	return axios.post("/storage/files/batch-url", data, {
		module: "storage"
	})
}

/** 逻辑删除本人文件 */
export function deleteStorageFile(fileId: string): Promise<void> {
	return axios.delete(`/storage/files/${fileId}`, {
		module: "storage"
	})
}

/** 初始化大文件分片上传 */
export function initMultipartUpload(
	data: StorageMultipartInitRequestDto
): Promise<StorageMultipartInitResultDto> {
	return axios.post("/storage/multipart/init", data, {
		module: "storage"
	})
}

/** 批量签发分片上传 URL */
export function presignMultipartParts(
	data: StorageMultipartPartsPresignRequestDto
): Promise<
	| StorageMultipartPresignedPartDto[]
	| { parts?: StorageMultipartPresignedPartDto[] }
> {
	return axios.post("/storage/multipart/parts/presign", data, {
		module: "storage"
	})
}

/** 查询已上传分片（断点续传） */
export function fetchUploadedMultipartParts(
	fileId: string
): Promise<
	StorageMultipartPartETagDto[] | { parts?: StorageMultipartPartETagDto[] }
> {
	return axios.get(`/storage/multipart/${fileId}/parts`, {
		module: "storage"
	})
}

/** 完成大文件分片合并 */
export function completeMultipartUpload(
	data: StorageMultipartCompleteRequestDto
): Promise<StorageFileUrlDto> {
	return axios.post("/storage/multipart/complete", data, {
		module: "storage"
	})
}

/** 取消大文件分片上传 */
export function abortMultipartUpload(
	data: StorageMultipartAbortRequestDto
): Promise<void> {
	return axios.post("/storage/multipart/abort", data, {
		module: "storage",
		showError: false
	})
}

/** 兼容旧调用的一步预签名直传函数 */
export async function uploadFileByPresign(
	file: File,
	biz: StorageBiz = "avatar"
): Promise<{ fileId: string; url: string }> {
	const mime = file.type || "application/octet-stream"
	const presign = await presignUploadFile({
		biz,
		filename: file.name,
		size: file.size,
		mime
	})

	const uploadUrl = presign.uploadUrl || presign.presignUrl || presign.url
	if (!uploadUrl || !presign.fileId) {
		throw new Error("未获取到有效的预签名上传地址")
	}

	const putRes = await fetch(uploadUrl, {
		method: "PUT",
		headers: {
			"Content-Type": mime,
			...presign.headers
		},
		body: file
	})

	if (!putRes.ok) {
		throw new Error(`文件直传失败 (${putRes.status})`)
	}

	const completed = await completePresignUpload({ fileId: presign.fileId })
	let url =
		completed?.url ||
		completed?.cdnUrl ||
		completed?.completedUrl ||
		completed?.objectKey ||
		completed?.key ||
		""

	if (!url) {
		const urlInfo = await fetchStorageFileUrl(presign.fileId)
		url =
			urlInfo?.url ||
			urlInfo?.cdnUrl ||
			urlInfo?.completedUrl ||
			urlInfo?.objectKey ||
			urlInfo?.key ||
			""
	}

	return {
		fileId: presign.fileId,
		url
	}
}
