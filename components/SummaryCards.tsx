import type { Project } from '@/lib/types'

interface Props {
  projects: Project[]
}

export default function SummaryCards({ projects }: Props) {
  const jinhaeng = projects.filter(p => p.section === '진행중')
  const gaechal = projects.filter(p => p.section === '개찰')

  const sum = (list: Project[]) =>
    list.reduce((acc, p) => acc + (p.amount ?? 0), 0)

  const today = new Date()
  const d7 = new Date(today)
  d7.setDate(d7.getDate() + 7)
  const dSoon = projects.filter(p => {
    if (!p.bid_opened_at) return false
    const d = new Date(p.bid_opened_at)
    return d >= today && d <= d7
  })

  const cards = [
    { label: '진행중', value: `${jinhaeng.length}건`, sub: `${fmtAmt(sum(jinhaeng))}억` },
    { label: '개찰', value: `${gaechal.length}건`, sub: `${fmtAmt(sum(gaechal))}억` },
    { label: '전체', value: `${projects.length}건`, sub: `${fmtAmt(sum(projects))}억` },
    { label: 'D-7 개찰 예정', value: `${dSoon.length}건`, sub: '이번 주 내' },
    { label: '진행중 용역비 합계', value: `${fmtAmt(sum(jinhaeng))}억`, sub: '원' },
  ]

  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map(c => (
        <div key={c.label} className="bg-[#F4F4F4] rounded-[4px] px-5 py-4">
          <p className="text-xs font-medium text-[#5C5E62] mb-2">{c.label}</p>
          <p className="text-2xl font-medium text-[#171A20]">{c.value}</p>
          <p className="text-xs text-[#8E8E8E] mt-1">{c.sub}</p>
        </div>
      ))}
    </div>
  )
}

function fmtAmt(n: number): string {
  return n % 1 === 0 ? String(n) : n.toFixed(1)
}
