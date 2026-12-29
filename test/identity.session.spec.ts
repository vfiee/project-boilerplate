import { NotFoundException } from "@nestjs/common"
import { describe, expect, it, vi } from "vitest"
import { SessionSharedController } from "../apps/identity-service/src/modules/session/controllers/session.shared.controller"
import { ENUM_SESSION_STATUS } from "../apps/identity-service/src/modules/session/enums/session.enum"
import { SessionService } from "../apps/identity-service/src/modules/session/services/session.service"

describe("identity-service SessionService hardening", () => {
	function createService(refreshSeconds = 604800) {
		const sessionQueue = {
			add: vi.fn().mockResolvedValue(undefined),
			remove: vi.fn().mockResolvedValue(undefined)
		}
		const cacheManager = {
			get: vi.fn(),
			set: vi.fn().mockResolvedValue(undefined),
			del: vi.fn().mockResolvedValue(undefined),
			clear: vi.fn().mockResolvedValue(undefined)
		}
		const configService = {
			get: (key: string) => {
				if (key === "auth.jwt.refreshToken.expirationTime")
					return refreshSeconds
				if (key === "app.name") return "identity"
				if (key === "session.keyPrefix") return "session"
				return undefined
			}
		}
		const helperDateService = {
			create: vi.fn(() => new Date("2026-12-29T00:00:00Z"))
		}
		const sessionRepository = {
			findAll: vi.fn(),
			updateMany: vi.fn().mockResolvedValue(undefined)
		}

		const service = new SessionService(
			sessionQueue as any,
			cacheManager as any,
			configService as any,
			helperDateService as any,
			sessionRepository as any
		)

		return { service, sessionQueue, cacheManager, sessionRepository }
	}

	it("stores Redis session TTL in milliseconds matching queue delay", async () => {
		const { service, sessionQueue, cacheManager } = createService(3600)
		const createdAt = new Date("2026-12-29T00:00:00Z")

		await service.setLoginSession(
			{ _id: "u-1" } as any,
			{ _id: "s-1", createdAt } as any
		)

		expect(cacheManager.set).toHaveBeenCalledWith(
			"identity:session:s-1",
			{ user: "u-1" },
			3600 * 1000
		)
		expect(sessionQueue.add).toHaveBeenCalledWith(
			expect.any(String),
			{ session: "s-1" },
			expect.objectContaining({
				jobId: "identity:session:s-1",
				delay: 3600 * 1000
			})
		)
	})

	it("returns typed session cache payload from findLoginSession", async () => {
		const { service, cacheManager } = createService()
		cacheManager.get.mockResolvedValueOnce({ user: "u-1" })
		await expect(service.findLoginSession("s-1")).resolves.toEqual({
			user: "u-1"
		})
	})

	it("only revokes ACTIVE sessions in updateManyRevokeByUser", async () => {
		const { service, cacheManager, sessionQueue, sessionRepository } =
			createService()
		sessionRepository.findAll.mockResolvedValueOnce([
			{ _id: "s-active-1" },
			{ _id: "s-active-2" }
		])

		await expect(service.updateManyRevokeByUser("u-1")).resolves.toBe(true)

		expect(sessionRepository.findAll).toHaveBeenCalledWith(
			{ user: "u-1", status: ENUM_SESSION_STATUS.ACTIVE },
			undefined
		)
		expect(cacheManager.del).toHaveBeenCalledTimes(2)
		expect(sessionQueue.remove).toHaveBeenCalledTimes(2)
		expect(sessionRepository.updateMany).toHaveBeenCalledWith(
			{ user: "u-1", status: ENUM_SESSION_STATUS.ACTIVE },
			expect.objectContaining({ status: ENUM_SESSION_STATUS.REVOKED }),
			undefined
		)
	})

	it("returns current active session or throws NotFoundException", async () => {
		const sessionService = {
			findOneActiveByIdAndUser: vi.fn(),
			mapList: vi.fn((items: any[]) => items)
		}
		const ctrl = new SessionSharedController({} as any, sessionService as any)
		const session = { _id: "s-1", user: "u-1" }

		sessionService.findOneActiveByIdAndUser.mockResolvedValueOnce(session)
		await expect(ctrl.current("u-1", "s-1")).resolves.toEqual({ data: session })

		sessionService.findOneActiveByIdAndUser.mockResolvedValueOnce(null)
		await expect(ctrl.current("u-1", "missing")).rejects.toThrow(
			NotFoundException
		)
	})
})
