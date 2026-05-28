'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import { updateWeeklyConfig } from '@/lib/supabase'
import type { WeeklyConfig } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

interface Props {
  config: WeeklyConfig | null
  onUpdate: (cfg: WeeklyConfig) => void
  onAddNew: () => void
  onExport: () => void
  exporting: boolean
}

export default function WeekHeader({ config, onUpdate, onAddNew, onExport, exporting }: Props) {
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(config?.week_start ?? '')
  const [end, setEnd] = useState(config?.week_end ?? '')
  const [saving, setSaving] = useState(false)

  const rangeLabel = config
    ? `${fmtDate(config.week_start)} ~ ${fmtDate(config.week_end)}`
    : '날짜 미설정'

  async function handleSave() {
    if (!start || !end) return
    setSaving(true)
    try {
      const cfg = await updateWeeklyConfig(start, end)
      onUpdate(cfg)
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between pb-4 border-b border-[#EEEEEE]">
        <div>
          <h1 className="text-[22px] font-medium text-[#171A20] tracking-normal">
            미래사업팀 주간업무
          </h1>
          <button
            onClick={() => { setStart(config?.week_start ?? ''); setEnd(config?.week_end ?? ''); setOpen(true) }}
            className="text-sm text-[#5C5E62] hover:text-[#393C41] transition-colors duration-[330ms] mt-1"
          >
            {rangeLabel}
            <span className="ml-1.5 text-xs text-[#8E8E8E]">수정</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onAddNew}
            className="h-10 px-5 text-sm font-medium text-white bg-[#3E6AE1] rounded-[4px] border-[3px] border-transparent transition-[background-color,border-color] duration-[330ms] hover:bg-[#3460cc]"
          >
            + 용역 추가
          </button>
          <button
            onClick={onExport}
            disabled={exporting}
            className="h-10 px-5 text-sm font-medium text-[#393C41] bg-white rounded-[4px] border border-[#D0D1D2] transition-[background-color,border-color,color] duration-[330ms] hover:border-[#393C41] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? '생성 중...' : 'HWPX 다운로드'}
          </button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-[#171A20] font-medium">주간 날짜 범위 수정</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <label className="text-sm text-[#393C41] mb-1.5 block">시작일</label>
              <input
                type="date"
                value={start}
                onChange={e => setStart(e.target.value)}
                className="w-full border border-[#EEEEEE] rounded-[4px] px-3 py-2 text-sm text-[#171A20] focus:outline-none focus:border-[#3E6AE1] transition-colors duration-[330ms]"
              />
            </div>
            <div>
              <label className="text-sm text-[#393C41] mb-1.5 block">종료일</label>
              <input
                type="date"
                value={end}
                onChange={e => setEnd(e.target.value)}
                className="w-full border border-[#EEEEEE] rounded-[4px] px-3 py-2 text-sm text-[#171A20] focus:outline-none focus:border-[#3E6AE1] transition-colors duration-[330ms]"
              />
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setOpen(false)}
              className="h-9 px-4 text-sm font-medium text-[#393C41] bg-white border border-[#D0D1D2] rounded-[4px] hover:border-[#393C41] transition-colors duration-[330ms]"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="h-9 px-4 text-sm font-medium text-white bg-[#3E6AE1] rounded-[4px] hover:bg-[#3460cc] transition-colors duration-[330ms] disabled:opacity-50"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function fmtDate(d: string): string {
  try {
    return format(parseISO(d), 'yyyy.M.d.', { locale: ko })
  } catch {
    return d
  }
}
