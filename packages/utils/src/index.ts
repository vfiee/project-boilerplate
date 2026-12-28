import { randomUUID } from "crypto"

export function generateTraceId(): string {
	return randomUUID()
}

export function normalizeBaseUrl(url: string): string {
	return url.replace(/\/+$/, "")
}

export function maskSecret(value: string, visibleTail = 4): string {
	if (value.length <= visibleTail) return "***"
	return `***${value.slice(-visibleTail)}`
}

export function ensureArray<T>(value: T | T[]): T[] {
	return Array.isArray(value) ? value : [value]
}
