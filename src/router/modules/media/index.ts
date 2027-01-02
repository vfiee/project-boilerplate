import type { AppRouteConfig } from ".."

const mediaRoutes: AppRouteConfig[] = [
	{
		path: "/media/collection",
		layout: "base",
		name: "media_collection",
		component: "media.collection.index",
		meta: {
			title: "媒体采集",
			icon: "ph:music-notes-plus",
			needLogin: true
		}
	}
]

export default mediaRoutes
