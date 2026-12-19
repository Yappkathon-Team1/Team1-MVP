import { useLocation } from 'react-router'
import Paywall from './Paywall'

/** 5.5 결제 유도 */
export default function PaywallPage() {
  const st = (useLocation().state ?? {}) as { place?: string | null; from?: string }
  return <Paywall place={st.place ?? null} from={st.from} />
}
