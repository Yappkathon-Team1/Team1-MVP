import { Link } from 'react-router'

/** 기반 세팅용 자리표시. 각 담당이 화면 구현 시 교체 */
export function Placeholder({ title, prd, links = [] }: { title: string; prd: string; links?: { to: string; label: string }[] }) {
  return (
    <section className="flex min-h-dvh flex-col gap-3 p-6">
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-neutral-500">PRD {prd}</p>
      <nav className="mt-4 flex flex-wrap gap-2">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="rounded-full border px-3 py-1 text-sm">{l.label}</Link>
        ))}
      </nav>
    </section>
  )
}
