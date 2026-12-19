import { Placeholder } from '@/components/common/Placeholder'

export default function PaywallPage() {
  return <Placeholder title="결제 유도" prd="5.5 PAY-*" links={[{ to: "/course/result", label: "시연용 결제" }, ]} />
}
