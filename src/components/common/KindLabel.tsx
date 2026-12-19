/** 값 종류 표시 (실측/예측/추정/AI 추천/AI 문장). 유리 배지 금지, 일반 글자 */
export function KindLabel({ kind }: { kind: string }) {
  return <span className="text-[11px] text-neutral-400">{kind}</span>
}
