import { useLocation } from 'react-router'
import Loading from './Loading'

/** 5.2.3 코스 짜는 중 */
export default function CourseLoadingPage() {
  const st = (useLocation().state ?? {}) as { redo?: boolean; fromId?: string }
  return <Loading redo={!!st.redo} fromId={st.fromId} />
}
