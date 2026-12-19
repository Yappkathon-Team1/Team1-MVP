import { useSearchParams } from 'react-router'
import Result from './Result'

/** 5.2.4 코스 결과 */
export default function CourseResultPage() {
  const [q] = useSearchParams()
  const id = q.get('id') ?? ''
  return <Result key={id} id={id} />
}
