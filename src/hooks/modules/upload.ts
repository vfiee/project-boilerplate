import {
	abortMultipartUpload,
	checkStorageUpload,
	completeMultipartUpload,
	completePresignUpload,
	deleteStorageFile,
	fetchStorageBatchUrls,
	fetchStorageFileMeta,
	fetchStorageFileUrl,
	fetchUploadedMultipartParts,
	initMultipartUpload,
	presignMultipartParts,
	presignUploadFile
} from "@/services/modules/storage"
import type {
	StorageBiz,
	StorageCheckResultDto,
	StorageFileMetaDto,
	StorageFileUrlDto,
	StorageMultipartPartETagDto,
	StorageMultipartPresignedPartDto
} from "@/services/modules/storage/types"
import { ref } from "vue"

const DEFAULT_PART_SIZE = 5 * 1024 * 1024
const DEFAULT_MULTIPART_THRESHOLD = 10 * 1024 * 1024

export interface UseUploadOptions {
	/** 业务场景分类（默认 common） */
	biz?: StorageBiz
	/** 允许的 MIME 类型列表，不传则不限制 */
	allowedMimeTypes?: string[]
	/** 最大文件大小（字节），不传则不限制 */
	maxSize?: number
	/** 校验或上传失败时是否自动弹出全局错误提示（默认 true） */
	showErrorToast?: boolean
	/** 是否开启 SHA-256 秒传检测（默认 true） */
	enableInstantUpload?: boolean
	/** 触发分片上传的文件大小阈值，字节（默认 10MB） */
	multipartThreshold?: number
	/** 分片大小，字节（默认 5MB） */
	partSize?: number
}

export interface UploadResult {
	fileId: string
	url: string
	instant?: boolean
}

function extractUrl(
	info?: Partial<StorageFileUrlDto & StorageCheckResultDto>
): string {
	return (
		info?.url ||
		info?.cdnUrl ||
		info?.completedUrl ||
		info?.objectKey ||
		info?.key ||
		""
	)
}

function normalizeParts(
	res:
		| StorageMultipartPresignedPartDto[]
		| { parts?: StorageMultipartPresignedPartDto[] }
): StorageMultipartPresignedPartDto[] {
	return Array.isArray(res) ? res : res?.parts || []
}

function normalizeUploadedParts(
	res: StorageMultipartPartETagDto[] | { parts?: StorageMultipartPartETagDto[] }
): StorageMultipartPartETagDto[] {
	return Array.isArray(res) ? res : res?.parts || []
}

export async function computeFileSha256(file: File): Promise<string> {
	const buffer = await file.arrayBuffer()
	const hashBuffer = await crypto.subtle.digest("SHA-256", buffer)
	return Array.from(new Uint8Array(hashBuffer))
		.map(b => b.toString(16).padStart(2, "0"))
		.join("")
}

function putBlobWithProgress(
	url: string,
	body: Blob,
	headers: Record<string, string>,
	onProgress: (loaded: number, total: number) => void,
	registerXhr: (xhr: XMLHttpRequest) => void,
	unregisterXhr: (xhr: XMLHttpRequest) => void
): Promise<string> {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest()
		registerXhr(xhr)
		xhr.open("PUT", url)
		Object.entries(headers).forEach(([key, value]) => {
			xhr.setRequestHeader(key, value)
		})
		xhr.upload.onprogress = event => {
			if (event.lengthComputable) {
				onProgress(event.loaded, event.total)
			}
		}
		xhr.onload = () => {
			unregisterXhr(xhr)
			if (xhr.status >= 200 && xhr.status < 300) {
				onProgress(body.size, body.size)
				const etag = xhr.getResponseHeader("ETag") || ""
				resolve(etag.replace(/"/g, ""))
			} else {
				reject(new Error(`文件直传失败 (${xhr.status})`))
			}
		}
		xhr.onerror = () => {
			unregisterXhr(xhr)
			reject(new Error("文件直传网络异常"))
		}
		xhr.onabort = () => {
			unregisterXhr(xhr)
			reject(new Error("文件上传已取消"))
		}
		xhr.send(body)
	})
}

export function useUpload(options: UseUploadOptions = {}) {
	const {
		biz = "common",
		allowedMimeTypes,
		maxSize,
		showErrorToast = true,
		enableInstantUpload = true,
		multipartThreshold = DEFAULT_MULTIPART_THRESHOLD,
		partSize = DEFAULT_PART_SIZE
	} = options

	const uploading = ref(false)
	const progress = ref(0)
	const error = ref<Error | null>(null)
	const fileId = ref("")
	const fileUrl = ref("")

	let activeXhrs: XMLHttpRequest[] = []
	let activeMultipartFileId = ""
	let aborted = false

	const registerXhr = (xhr: XMLHttpRequest) => {
		activeXhrs.push(xhr)
	}
	const unregisterXhr = (xhr: XMLHttpRequest) => {
		activeXhrs = activeXhrs.filter(item => item !== xhr)
	}

	function notifyError(message: string): void {
		if (showErrorToast) {
			window.$message?.error?.(message)
		}
	}

	function validateFile(file: File): boolean {
		if (allowedMimeTypes?.length && !allowedMimeTypes.includes(file.type)) {
			notifyError(`不支持的文件格式：${file.type || "未知格式"}`)
			return false
		}
		if (maxSize && file.size > maxSize) {
			const sizeMb = (maxSize / 1024 / 1024).toFixed(1).replace(/\.0$/, "")
			notifyError(`文件大小不能超过 ${sizeMb}MB`)
			return false
		}
		return true
	}

	async function getFileMeta(id: string): Promise<StorageFileMetaDto> {
		return fetchStorageFileMeta(id)
	}

	async function getFileUrl(id: string): Promise<string> {
		const info = await fetchStorageFileUrl(id)
		return extractUrl(info)
	}

	async function getBatchUrls(
		fileIds: string[]
	): Promise<StorageFileUrlDto[] | Record<string, string | StorageFileUrlDto>> {
		return fetchStorageBatchUrls({ fileIds })
	}

	async function deleteFile(id: string): Promise<void> {
		await deleteStorageFile(id)
		if (fileId.value === id) {
			fileId.value = ""
			fileUrl.value = ""
		}
	}

	async function checkFile(
		file: File,
		overrideBiz?: StorageBiz
	): Promise<{ sha256: string; hit: boolean; fileId: string; url: string }> {
		const sha256 = await computeFileSha256(file)
		const mime = file.type || "application/octet-stream"
		const res = await checkStorageUpload({
			biz: overrideBiz || biz,
			filename: file.name,
			size: file.size,
			mime,
			sha256
		})
		const hit = Boolean(res?.instant || res?.exists || res?.hit)
		let url = extractUrl(res)
		if (hit && res?.fileId && !url) {
			url = await getFileUrl(res.fileId)
		}
		return {
			sha256,
			hit,
			fileId: res?.fileId || "",
			url
		}
	}

	async function uploadSingle(
		file: File,
		targetBiz: StorageBiz,
		sha256?: string
	): Promise<UploadResult> {
		const mime = file.type || "application/octet-stream"
		const presign = await presignUploadFile({
			biz: targetBiz,
			filename: file.name,
			size: file.size,
			mime,
			sha256
		})

		const uploadUrl = presign.uploadUrl || presign.presignUrl || presign.url
		if (!uploadUrl || !presign.fileId) {
			throw new Error("未获取到有效的预签名上传地址")
		}

		await putBlobWithProgress(
			uploadUrl,
			file,
			{
				"Content-Type": mime,
				...presign.headers
			},
			(loaded, total) => {
				if (total > 0) {
					progress.value = Math.round((loaded / total) * 100)
				}
			},
			registerXhr,
			unregisterXhr
		)

		const completed = await completePresignUpload({ fileId: presign.fileId })
		const url = extractUrl(completed) || (await getFileUrl(presign.fileId))

		return {
			fileId: presign.fileId,
			url,
			instant: false
		}
	}

	async function uploadMultipart(
		file: File,
		overrideBiz?: StorageBiz,
		sha256?: string
	): Promise<UploadResult> {
		const targetBiz = overrideBiz || biz
		const mime = file.type || "application/octet-stream"

		const initRes = await initMultipartUpload({
			biz: targetBiz,
			filename: file.name,
			size: file.size,
			mime,
			sha256,
			partSize
		})
		const currentFileId = initRes.fileId
		if (!currentFileId) {
			throw new Error("初始化分片上传失败")
		}
		activeMultipartFileId = currentFileId
		const actualPartSize = initRes.partSize || partSize
		const totalParts = Math.ceil(file.size / actualPartSize)

		// 断点续传：查询已上传分片
		const uploadedParts = normalizeUploadedParts(
			await fetchUploadedMultipartParts(currentFileId)
		)
		const uploadedMap = new Map<number, string>()
		let uploadedBytes = 0
		uploadedParts.forEach(part => {
			if (part.partNumber && part.etag) {
				uploadedMap.set(part.partNumber, part.etag)
				const start = (part.partNumber - 1) * actualPartSize
				const end = Math.min(start + actualPartSize, file.size)
				uploadedBytes += Math.max(0, end - start)
			}
		})

		const missingPartNumbers: number[] = []
		for (let n = 1; n <= totalParts; n++) {
			if (!uploadedMap.has(n)) {
				missingPartNumbers.push(n)
			}
		}

		if (missingPartNumbers.length > 0) {
			const presignedList = normalizeParts(
				await presignMultipartParts({
					fileId: currentFileId,
					partNumbers: missingPartNumbers
				})
			)
			const presignMap = new Map<number, StorageMultipartPresignedPartDto>()
			presignedList.forEach(item => {
				presignMap.set(item.partNumber, item)
			})

			for (const partNumber of missingPartNumbers) {
				if (aborted) {
					throw new Error("文件上传已取消")
				}
				const presigned = presignMap.get(partNumber)
				const uploadUrl =
					presigned?.uploadUrl || presigned?.presignUrl || presigned?.url
				if (!uploadUrl) {
					throw new Error(`分片 #${partNumber} 未获取到上传地址`)
				}
				const start = (partNumber - 1) * actualPartSize
				const end = Math.min(start + actualPartSize, file.size)
				const chunk = file.slice(start, end)
				const baseLoaded = uploadedBytes

				const etag = await putBlobWithProgress(
					uploadUrl,
					chunk,
					{
						"Content-Type": mime,
						...presigned?.headers
					},
					loaded => {
						progress.value = Math.min(
							100,
							Math.round(((baseLoaded + loaded) / file.size) * 100)
						)
					},
					registerXhr,
					unregisterXhr
				)
				uploadedBytes += chunk.size
				uploadedMap.set(partNumber, etag)
			}
		}

		const parts: StorageMultipartPartETagDto[] = Array.from(
			uploadedMap.entries()
		)
			.sort((a, b) => a[0] - b[0])
			.map(([partNumber, etag]) => ({ partNumber, etag }))

		const completed = await completeMultipartUpload({
			fileId: currentFileId,
			parts
		})
		const url = extractUrl(completed) || (await getFileUrl(currentFileId))
		activeMultipartFileId = ""
		progress.value = 100

		return {
			fileId: currentFileId,
			url,
			instant: false
		}
	}

	async function abort(): Promise<void> {
		aborted = true
		activeXhrs.forEach(xhr => xhr.abort())
		activeXhrs = []
		if (activeMultipartFileId) {
			const id = activeMultipartFileId
			activeMultipartFileId = ""
			try {
				await abortMultipartUpload({ fileId: id })
			} catch {
				// 忽略取消接口异常
			}
		}
		uploading.value = false
	}

	async function upload(
		file: File,
		overrideBiz?: StorageBiz
	): Promise<UploadResult> {
		const targetBiz = overrideBiz || biz
		error.value = null
		progress.value = 0
		aborted = false

		if (!validateFile(file)) {
			const err = new Error("文件校验未通过")
			error.value = err
			throw err
		}

		uploading.value = true
		try {
			let sha256: string | undefined
			if (enableInstantUpload) {
				const checkRes = await checkFile(file, targetBiz)
				sha256 = checkRes.sha256
				if (checkRes.hit && checkRes.fileId) {
					fileId.value = checkRes.fileId
					fileUrl.value = checkRes.url
					progress.value = 100
					return {
						fileId: checkRes.fileId,
						url: checkRes.url,
						instant: true
					}
				}
			}

			const result =
				file.size >= multipartThreshold
					? await uploadMultipart(file, targetBiz, sha256)
					: await uploadSingle(file, targetBiz, sha256)

			fileId.value = result.fileId
			fileUrl.value = result.url
			return result
		} catch (err) {
			const normalized = err instanceof Error ? err : new Error("文件上传失败")
			error.value = normalized
			notifyError(normalized.message)
			throw normalized
		} finally {
			uploading.value = false
		}
	}

	function reset(): void {
		aborted = false
		activeXhrs = []
		activeMultipartFileId = ""
		uploading.value = false
		progress.value = 0
		error.value = null
		fileId.value = ""
		fileUrl.value = ""
	}

	return {
		uploading,
		progress,
		error,
		fileId,
		fileUrl,
		validateFile,
		computeSha256: computeFileSha256,
		checkFile,
		upload,
		uploadMultipart,
		abort,
		getFileMeta,
		getFileUrl,
		getBatchUrls,
		deleteFile,
		reset
	}
}
