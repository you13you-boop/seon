'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createProject, updateProject, deleteProject } from '@/lib/supabase'
import type { Project } from '@/lib/types'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'

const schema = z.object({
  name: z.string().min(1, '용역명을 입력하세요'),
  director: z.string().optional(),
  submitted_at: z.string().optional(),
  presented_at: z.string().optional(),
  bid_opened_at: z.string().optional(),
  amount: z.string().optional(),
  note: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  project: Project | null
  isNew: boolean
  isOpen: boolean
  onClose: () => void
  onSave: () => void
}

export default function EditPanel({ project, isNew, isOpen, onClose, onSave }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (isOpen) {
      reset({
        name: project?.name ?? '',
        director: project?.director ?? '',
        submitted_at: project?.submitted_at ?? '',
        presented_at: project?.presented_at ?? '',
        bid_opened_at: project?.bid_opened_at ?? '',
        amount: project?.amount != null ? String(project.amount) : '',
        note: project?.note ?? '',
      })
    }
  }, [isOpen, project, reset])

  async function onSubmit(values: FormValues) {
    const input = {
      name: values.name,
      director: values.director || null,
      submitted_at: values.submitted_at || null,
      presented_at: values.presented_at || null,
      bid_opened_at: values.bid_opened_at || null,
      amount: values.amount ? parseFloat(values.amount) : null,
      note: values.note || null,
    }
    if (isNew) {
      await createProject(input)
    } else if (project) {
      await updateProject(project.id, input)
    }
    onSave()
  }

  async function handleDelete() {
    if (!project || !confirm(`"${project.name}" 을(를) 삭제하시겠습니까?`)) return
    await deleteProject(project.id)
    onSave()
  }

  return (
    <Sheet open={isOpen} onOpenChange={v => !v && onClose()}>
      <SheetContent className="w-[420px] sm:w-[480px] overflow-y-auto bg-white border-l border-[#EEEEEE]">
        <SheetHeader className="border-b border-[#EEEEEE] pb-4">
          <SheetTitle className="text-[17px] font-medium text-[#171A20]">
            {isNew ? '용역 추가' : '용역 수정'}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <Field label="용역명 *" error={errors.name?.message}>
            <input
              {...register('name')}
              placeholder="용역명을 입력하세요"
              className="w-full h-10 px-3 text-sm text-[#171A20] placeholder:text-[#8E8E8E] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
            />
          </Field>

          <Field label="단장">
            <input
              {...register('director')}
              placeholder="담당 단장"
              className="w-full h-10 px-3 text-sm text-[#171A20] placeholder:text-[#8E8E8E] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="제출일">
              <input
                type="date"
                {...register('submitted_at')}
                className="w-full h-10 px-3 text-sm text-[#171A20] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
              />
            </Field>
            <Field label="발표/면접일">
              <input
                type="date"
                {...register('presented_at')}
                className="w-full h-10 px-3 text-sm text-[#171A20] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="개찰일">
              <input
                type="date"
                {...register('bid_opened_at')}
                className="w-full h-10 px-3 text-sm text-[#171A20] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
              />
            </Field>
            <Field label="용역비 (억원)">
              <input
                type="number"
                step="0.1"
                min="0"
                {...register('amount')}
                placeholder="예: 23.6"
                className="w-full h-10 px-3 text-sm text-[#171A20] placeholder:text-[#8E8E8E] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms]"
              />
            </Field>
          </div>

          <Field label="내용">
            <textarea
              {...register('note')}
              rows={3}
              placeholder="-건축 홍길동 -토목 김철수"
              className="w-full px-3 py-2.5 text-sm text-[#171A20] placeholder:text-[#8E8E8E] bg-[#F4F4F4] border-0 rounded-[4px] focus:outline-none focus:ring-1 focus:ring-[#3E6AE1] transition-all duration-[330ms] resize-none"
            />
          </Field>

          <p className="text-xs text-[#8E8E8E]">
            * 발표/면접일이 오늘 이전이면 <span className="text-[#393C41] font-medium">개찰</span> 섹션으로 자동 분류됩니다.
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-[#EEEEEE]">
            {!isNew && (
              <button
                type="button"
                onClick={handleDelete}
                className="h-9 px-4 text-sm font-medium text-red-500 hover:text-red-600 transition-colors duration-[330ms]"
              >
                삭제
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 text-sm font-medium text-[#393C41] bg-white border border-[#D0D1D2] rounded-[4px] hover:border-[#393C41] transition-colors duration-[330ms]"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-9 px-4 text-sm font-medium text-white bg-[#3E6AE1] rounded-[4px] hover:bg-[#3460cc] transition-colors duration-[330ms] disabled:opacity-50"
              >
                {isSubmitting ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-[#5C5E62] mb-1.5 block">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
