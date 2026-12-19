import { useSyncExternalStore } from 'react'

/** localStorage 영속 + 탭 간 동기화되는 아주 작은 스토어 */
export function createStore<T>(key: string, initial: T) {
  let state: T = (() => {
    try { const raw = localStorage.getItem(key); return raw ? { ...initial, ...JSON.parse(raw) } : initial } catch { return initial }
  })()
  const subs = new Set<() => void>()
  const set = (next: Partial<T> | ((s: T) => Partial<T>)) => {
    const patch = typeof next === 'function' ? next(state) : next
    state = Array.isArray(state) ? (patch as T) : { ...state, ...patch }
    localStorage.setItem(key, JSON.stringify(state))
    subs.forEach((f) => f())
  }
  const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f) }
  const use = () => useSyncExternalStore(subscribe, () => state)
  return { use, get: () => state, set }
}
