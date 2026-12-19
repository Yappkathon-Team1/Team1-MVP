import { env } from '@/lib/env'

export class ApiError extends Error {
  status: number
  detail: unknown
  constructor(status: number, detail: unknown) { super(`API ${status}`); this.status = status; this.detail = detail }
}

type Params = Record<string, string | number | boolean | null | undefined | string[]>

export async function apiGet<T>(path: string, params: Params = {}, mock?: () => Promise<{ default: unknown }>): Promise<T> {
  if (env.useMock && mock) return (await mock()).default as T
  const url = new URL(path, env.apiBaseUrl)
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === '') continue
    if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(k, x))
    else url.searchParams.set(k, String(v))
  }
  const res = await fetch(url)
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, body?.detail ?? body)
  return body as T
}
