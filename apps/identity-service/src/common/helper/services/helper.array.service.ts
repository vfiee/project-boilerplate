import { Injectable } from "@nestjs/common"
import { isDeepStrictEqual } from "util"
import { IHelperArrayService } from "src/common/helper/interfaces/helper.array-service.interface"

@Injectable()
export class HelperArrayService implements IHelperArrayService {
	getByIndexFromLeft<T>(array: T[], index: number): T[] {
		return index < 0 ? [] : array.slice(0, index + 1)
	}

	getByIndexFromRight<T>(array: T[], index: number): T[] {
		if (index < 0) return []
		const count = index + 1
		return count >= array.length
			? [...array]
			: array.slice(array.length - count)
	}

	getDifference<T>(a: T[], b: T[]): T[] {
		const bSet = new Set(b)
		return a.filter(item => !bSet.has(item))
	}

	getIntersection<T>(a: T[], b: T[]): T[] {
		const bSet = new Set(b)
		return [...new Set(a.filter(item => bSet.has(item)))]
	}

	concat<T>(a: T[], b: T[]): T[] {
		return [...a, ...b]
	}

	concatUnique<T>(a: T[], b: T[]): T[] {
		return [...new Set([...a, ...b])]
	}

	unique<T>(array: T[]): T[] {
		return [...new Set(array)]
	}

	shuffle<T>(array: T[]): T[] {
		const result = [...array]
		for (let i = result.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1))
			;[result[i], result[j]] = [result[j], result[i]]
		}
		return result
	}

	equals<T>(a: T[], b: T[]): boolean {
		return isDeepStrictEqual(a, b)
	}

	notEquals<T>(a: T[], b: T[]): boolean {
		return !isDeepStrictEqual(a, b)
	}

	in<T>(a: T[], b: T[]): boolean {
		const bSet = new Set(b)
		return a.some(item => bSet.has(item))
	}

	notIn<T>(a: T[], b: T[]): boolean {
		const bSet = new Set(b)
		return !a.some(item => bSet.has(item))
	}

	chunk<T>(a: T[], size: number): T[][] {
		if (size <= 0) return []
		const result: T[][] = []
		for (let i = 0; i < a.length; i += size) {
			result.push(a.slice(i, i + size))
		}
		return result
	}
}
