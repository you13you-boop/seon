'use client'

import { useMemo } from 'react'
import {
  PieChart, Pie, Cell, Tooltip as PieTooltip,
  BarChart, Bar, XAxis, YAxis, Tooltip as BarTooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import type { Project } from '@/lib/types'

interface Props {
  projects: Project[]
}

const COLORS = { '진행중': '#3E6AE1', '개찰': '#393C41' }

export default function Charts({ projects }: Props) {
  const donutData = useMemo(() => {
    const jinhaeng = projects.filter(p => p.section === '진행중').length
    const gaechal = projects.filter(p => p.section === '개찰').length
    return [
      { name: '진행중', value: jinhaeng },
      { name: '개찰', value: gaechal },
    ]
  }, [projects])

  const barData = useMemo(() => {
    const now = new Date()
    const months: Record<string, number> = {}
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
      months[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`] = 0
    }
    for (const p of projects) {
      if (!p.bid_opened_at || p.amount == null) continue
      const key = p.bid_opened_at.slice(0, 7)
      if (key in months) months[key] += p.amount
    }
    return Object.entries(months).map(([k, v]) => ({
      month: `${parseInt(k.split('-')[1])}월`,
      amount: parseFloat(v.toFixed(1)),
    }))
  }, [projects])

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-[#F4F4F4] rounded-[4px] p-5">
        <p className="text-xs font-medium text-[#5C5E62] mb-4">섹션 비율</p>
        <div className="flex items-center gap-6">
          <ResponsiveContainer width={110} height={110}>
            <PieChart>
              <Pie data={donutData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" strokeWidth={0}>
                {donutData.map(entry => (
                  <Cell key={entry.name} fill={COLORS[entry.name as keyof typeof COLORS]} />
                ))}
              </Pie>
              <PieTooltip
                contentStyle={{ background: '#fff', border: '1px solid #EEEEEE', borderRadius: 4, fontSize: 12 }}
                formatter={(v) => [`${v}건`]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2">
            {donutData.map(d => (
              <div key={d.name} className="flex items-center gap-2">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ background: COLORS[d.name as keyof typeof COLORS] }}
                />
                <span className="text-xs text-[#5C5E62]">{d.name}</span>
                <span className="text-xs font-medium text-[#171A20]">{d.value}건</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#F4F4F4] rounded-[4px] p-5">
        <p className="text-xs font-medium text-[#5C5E62] mb-4">월별 개찰 예정 용역비 (억원)</p>
        <ResponsiveContainer width="100%" height={110}>
          <BarChart data={barData} barSize={18}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEEEEE" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8E8E8E' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#8E8E8E' }} axisLine={false} tickLine={false} width={28} />
            <BarTooltip
              contentStyle={{ background: '#fff', border: '1px solid #EEEEEE', borderRadius: 4, fontSize: 12 }}
              formatter={(v) => [`${v}억`, '용역비']}
            />
            <Bar dataKey="amount" fill="#3E6AE1" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
