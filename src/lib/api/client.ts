import { env } from '@/lib/env'
import { supabase } from '@/lib/supabase'

export class ApiError extends Error {
  code: string
  constructor(code: string, message: string) { super(message); this.code = code }
}

type Mock = () => Promise<{ default: unknown }>
// RPC가 아직 배포되지 않았을 때(함수 없음) mock으로 대체해 병렬 개발이 막히지 않게 한다
const NOT_DEPLOYED = new Set(['PGRST202', '42883', 'NOT_FOUND'])
const fallback = async <T>(code: string, mock?: Mock): Promise<T | undefined> => {
  if (mock && NOT_DEPLOYED.has(code)) {
    console.warn(`[api] ${code}: 서버 함수가 아직 없어 mock 사용`)
    return (await mock()).default as T
  }
}

/** Supabase RPC 호출. VITE_USE_MOCK=true면 mock */
export async function rpc<T>(fn: string, args: Record<string, unknown>, mock?: Mock): Promise<T> {
  if (env.useMock && mock) return (await mock()).default as T
  const { data, error } = await supabase.rpc(fn, args)
  if (error) {
    const fb = await fallback<T>(error.code, mock)
    if (fb !== undefined) return fb
    throw new ApiError(error.code, error.message)
  }
  return data as T
}

/** Supabase Edge Function 호출 (POST JSON) */
export async function invoke<T>(fn: string, body: object, mock?: Mock): Promise<T> {
  if (env.useMock && mock) return (await mock()).default as T
  const { data, error } = await supabase.functions.invoke(fn, { body: body as Record<string, unknown> })
  if (error) {
    const status = (error as { context?: { status?: number } }).context?.status
    const fb = await fallback<T>(status === 404 ? 'NOT_FOUND' : String(status ?? 'ERR'), mock)
    if (fb !== undefined) return fb
    throw new ApiError(String(status ?? 'ERR'), error.message)
  }
  return data as T
}
