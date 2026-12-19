import { useParams } from 'react-router'
import Questions from './Questions'

/** 5.2.2 코스 질문 1 ~ 4 */
export default function CourseQuestionsPage() {
  const n = Number(useParams().step)
  const step = n >= 1 && n <= 4 ? n : 1
  return <Questions key={step} step={step} />
}
