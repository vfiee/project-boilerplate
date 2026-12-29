import { get } from 'lodash-es'

export function getStorage<T = unknown>(
  key: string,
  path?: string,
  defaultValue?: T
): T | null {
  let data: unknown
  try {
    const raw = localStorage.getItem(key)
    data = raw ? JSON.parse(raw) : undefined
    if (path) {
      data = get(data, path, defaultValue)
    }
    data = data === undefined ? defaultValue : data
  } catch {
    data = null
  }
  return (data ?? null) as T | null
}

export function setStorage<T = unknown>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

export function removeStorage(key: string | string[]): void {
  if (typeof key === 'string') {
    localStorage.removeItem(key)
  } else if (Array.isArray(key)) {
    for (let i = 0; i < key.length; i++) {
      localStorage.removeItem(key[i])
    }
  }
}
