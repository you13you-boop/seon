'use client'

import { useState, useEffect, useCallback } from 'react'
import LogoutButton from './LogoutButton'
import dynamic from 'next/dynamic'
import { fetchProjects, fetchWeeklyConfig, deleteProject } from '@/lib/supabase'
import type { Project, WeeklyConfig } from '@/lib/types'
import WeekHeader from './WeekHeader'
import SummaryCards from './SummaryCards'
import ProjectTable from './ProjectTable'
import EditPanel from './EditPanel'

const Charts = dynamic(() => import('./Charts'), { ssr: false })

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [config, setConfig] = useState<WeeklyConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [exporting, setExporting] = useState(false)

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([fetchProjects(), fetchWeeklyConfig()])
      setProjects(p)
      setConfig(c)
      setError(null)
    } catch (e) {
      setError('데이터를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const gaechal = projects.filter(p => p.section === '개찰')
  const jinhaeng = projects.filter(p => p.section === '진행중')

  function handleAddNew() {
    setSelectedProject(null)
    setIsNew(true)
    setIsPanelOpen(true)
  }

  function handleEdit(p: Project) {
    setSelectedProject(p)
    setIsNew(false)
    setIsPanelOpen(true)
  }

  async function handleDelete(p: Project) {
    if (!confirm(`"${p.name}" 을(를) 삭제하시겠습니까?`)) return
    await deleteProject(p.id)
    await load()
  }

  async function handleSave() {
    setIsPanelOpen(false)
    await load()
  }

  async function handleExport() {
    setExporting(true)
    try {
      const res = await fetch('/api/export/hwpx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects, config }),
      })
      if (!res.ok) throw new Error(await res.text())

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const end = config ? new Date(config.week_end) : new Date()
      a.download = `주간업무(${end.getMonth() + 1}.${end.getDate()}).hwpx`
      a.href = url
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert('HWPX 생성 중 오류가 발생했습니다.')
      console.error(e)
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-[#8E8E8E]">불러오는 중...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="flex justify-end px-4 pt-2"><LogoutButton /></div>
      <div className="max-w-screen-xl mx-auto px-8 py-8 space-y-6">
        <WeekHeader
          config={config}
          onUpdate={cfg => { setConfig(cfg) }}
          onAddNew={handleAddNew}
          onExport={handleExport}
          exporting={exporting}
        />

        <SummaryCards projects={projects} />

        <Charts projects={projects} />

        <ProjectTable
          gaechal={gaechal}
          jinhaeng={jinhaeng}
          search={search}
          onSearchChange={setSearch}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddNew={handleAddNew}
        />
      </div>

      <EditPanel
        project={selectedProject}
        isNew={isNew}
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}
