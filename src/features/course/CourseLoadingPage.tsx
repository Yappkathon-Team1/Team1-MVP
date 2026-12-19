import { Placeholder } from '@/components/common/Placeholder'

export default function CourseLoadingPage() {
  return <Placeholder title="코스 짜는 중" prd="5.2.3" links={[{ to: "/course/result", label: "결과" }, ]} />
}
