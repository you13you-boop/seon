'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import type { Project, SectionType } from '@/lib/types'

interface Props {
  gaechal: Project[]
  jinhaeng: Project[]
  search: string
  onSearchChange: (v: string) => void
  onEdit: (p: Project) => void
  onDelete: (p: Project) => void
  onAddNew: () => void
}

export default function ProjectTable({
  gaechal,
  jinhaeng,
  search,
  onSearchChange,
  onEdit,
  onDelete,
  onAddNew,
}: Props) {
  const [collapsed, setCollapsed] = useState<Record<SectionType, boolean>>({
    개찰: false,
    진행중: false,
  })

  const filterFn = (p: Project) =>
    !search || p.name.includes(search) || (p.director ?? '').includes(search)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <input
          placeholder="용역명 또는 단장으로 검색..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          className="h-9 max-w-sm w-full px-3 text-sm text-[#171A20] placeholder:text-[#8E8E8E] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
        />
        <button
          onClick={onAddNew}
          className="text-sm font-medium text-[#3E6AE1] hover:text-[#3460cc] transition-colors duration-[330ms]"
        >
          + 용역 추가
        </button>
      </div>

      <div className="bg-white border border-[#EEEEEE] rounded-[4px] overflow-hidden">
        <Section
          label="진행중"
          projects={jinhaeng.filter(filterFn)}
          collapsed={collapsed['진행중']}
          onToggle={() => setCollapsed(p => ({ ...p, '진행중': !p['진행중'] }))}
          onEdit={onEdit}
          onDelete={onDelete}
          dotColor="#3E6AE1"
        />
        <div className="border-t border-[#EEEEEE]" />
        <Section
          label="개찰"
          projects={gaechal.filter(filterFn)}
          collapsed={collapsed['개찰']}
          onToggle={() => setCollapsed(p => ({ ...p, '개찰': !p['개찰'] }))}
          onEdit={onEdit}
          onDelete={onDelete}
          dotColor="#393C41"
        />
      </div>
    </div>
  )
}

function Section({
  label,
  projects,
  collapsed,
  onToggle,
  onEdit,
  onDelete,
  dotColor,
}: {
  label: string
  projects: Project[]
  collapsed: boolean
  onToggle: () => void
  onEdit: (p: Project) => void
  onDelete: (p: Project) => void
  dotColor: string
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2.5 px-4 py-3 bg-[#F4F4F4] hover:bg-[#EEEEEE] transition-colors duration-[330ms] text-left"
      >
        <span
          className="inline-block w-2 h-2 rounded-full flex-shrink-0"
          style={{ background: dotColor }}
        />
        <span className="text-sm font-medium text-[#171A20]">{label}</span>
        <span className="text-xs text-[#8E8E8E]">{projects.length}건</span>
        <span className="text-[10px] text-[#8E8E8E] ml-auto">{collapsed ? '▶' : '▼'}</span>
      </button>

      {!collapsed && (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EEEEEE]">
              {['번호', '용역명', '단장', '제출일', '발표/면접일', '개찰일', '용역비(억)', '내용', ''].map((h, i) => (
                <th
                  key={i}
                  className="px-4 py-2.5 text-left text-xs font-medium text-[#8E8E8E] whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-xs text-[#8E8E8E]">
                  항목이 없습니다
                </td>
              </tr>
            ) : (
              projects.map(p => (
                <tr
                  key={p.id}
                  className="border-b border-[#F4F4F4] hover:bg-[#F4F4F4] transition-colors duration-[330ms] last:border-0 group"
                >
                  <td className="px-4 py-3 text-[#8E8E8E] tabular-nums w-10 text-xs">{p.order_num}</td>
                  <td className="px-4 py-3 font-medium text-[#171A20] max-w-[200px] truncate">{p.name}</td>
                  <td className="px-4 py-3 text-[#393C41] whitespace-nowrap">{p.director ?? '—'}</td>
                  <td className="px-4 py-3 text-[#5C5E62] tabular-nums whitespace-nowrap">{fmtD(p.submitted_at)}</td>
                  <td className="px-4 py-3 text-[#5C5E62] tabular-nums whitespace-nowrap">{fmtD(p.presented_at)}</td>
                  <td className="px-4 py-3 text-[#5C5E62] tabular-nums whitespace-nowrap">{fmtD(p.bid_opened_at)}</td>
                  <td className="px-4 py-3 tabular-nums text-right text-[#171A20] font-medium whitespace-nowrap">
                    {p.amount != null ? `${p.amount}억` : '—'}
                  </td>
                  <td className="px-4 py-3 text-[#5C5E62] text-xs max-w-[160px] truncate">{p.note ?? ''}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-[330ms]">
                      <button
                        onClick={e => { e.stopPropagation(); onEdit(p) }}
                        title="수정"
                        className="p-1.5 rounded-[4px] hover:bg-white text-[#8E8E8E] hover:text-[#3E6AE1] transition-colors duration-[330ms]"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); onDelete(p) }}
                        title="삭제"
                        className="p-1.5 rounded-[4px] hover:bg-white text-[#8E8E8E] hover:text-red-500 transition-colors duration-[330ms]"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  )
}

function fmtD(d: string | null): string {
  if (!d) return '추후'
  try {
    return format(parseISO(d), 'M/d')
  } catch {
    return d
  }
}
