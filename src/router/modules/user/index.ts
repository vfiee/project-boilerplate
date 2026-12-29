import type { AppRouteConfig } from ".."

const userRoutes: AppRouteConfig[] = [
	{
		path: "/user/profile",
		layout: "base",
		name: "user_profile",
		component: "user.profile.index",
		meta: {
			title: "个人中心",
			needLogin: true,
			hideInMenu: true,
			icon: "ph:user-circle"
		}
	}
]

export default userRoutes
