import { Placeholder } from '@/components/common/Placeholder'

export default function HomePage() {
  return <Placeholder title="홈" prd="4.1, 5.3, 5.7" links={[{ to: "/search", label: "검색" }, { to: "/profile", label: "프로필" }, { to: "/course/questions/1", label: "코스 보기" }, ]} />
}
