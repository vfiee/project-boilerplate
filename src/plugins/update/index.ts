import { Button } from "ant-design-vue"
import { h } from "vue"

export function setupAppUpdate(): void {
	const { PROD } = import.meta.env
	if (!PROD) return

	let isShow = false
	let updateTimer: ReturnType<typeof setTimeout> | undefined
	const UPDATE_CHECK_INTERVAL = 5 * 60 * 1000

	const startUpdateTimeout = (): void => {
		if (updateTimer) {
			clearTimeout(updateTimer)
		}
		updateTimer = setTimeout(() => {
			void checkForUpdates()
		}, UPDATE_CHECK_INTERVAL)
	}

	const checkForUpdates = async (): Promise<void> => {
		if (isShow) return

		try {
			const buildTime = await getHtmlBuildTime()
			if (!buildTime || buildTime === String(BUILD_TIME)) return

			isShow = true
			const key = `open${Date.now()}`

			window.$notification?.open({
				key,
				message: "系统版本更新通知",
				description: "检测到系统有新版本发布，是否立即刷新页面？",
				btn() {
					return h(
						"div",
						{
							style: {
								display: "flex",
								justifyContent: "end",
								gap: "12px",
								width: "325px"
							}
						},
						[
							h(
								Button,
								{
									onClick() {
										window.$notification?.destroy?.(key)
										isShow = false
									}
								},
								() => "稍后再说"
							),
							h(
								Button,
								{
									type: "primary",
									onClick() {
										location.reload()
									}
								},
								() => "立即刷新"
							)
						]
					)
				},
				onClose() {
					isShow = false
				}
			})
		} catch {
			// 网络抖动或临时不可用时不抛出未捕获异常
		} finally {
			startUpdateTimeout()
		}
	}

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			void checkForUpdates()
		}
	})
	startUpdateTimeout()
}

async function getHtmlBuildTime(): Promise<string> {
	const baseUrl = import.meta.env.VITE_BASE_URL || "/"
	const res = await fetch(`${baseUrl}index.html?time=${Date.now()}`, {
		cache: "no-store"
	})
	if (!res.ok) return ""
	const html = await res.text()
	const match = html.match(/<meta name="buildTime" content="(.*)">/)
	return match?.[1] || ""
}
