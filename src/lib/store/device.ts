const KEY = 'nc:anon-id'
/** PRD 10장: 로그인 없음. 기기 익명 ID */
export function getAnonId() {
  let id = localStorage.getItem(KEY)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY, id) }
  return id
}
