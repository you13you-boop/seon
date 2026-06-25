import { createClient } from '@supabase/supabase-js'
import type { Project, ProjectInput, WeeklyConfig } from './types'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function fetchProjects(): Promise<Project[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('order_num', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function fetchWeeklyConfig(): Promise<WeeklyConfig | null> {
  const supabase = getSupabase()
  const { data } = await supabase.from('weekly_config').select('*').single()
  return data
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const supabase = getSupabase()
  const { data: existing } = await supabase
    .from('projects')
    .select('order_num')
    .order('order_num', { ascending: false })
    .limit(1)

  const nextOrder = (existing?.[0]?.order_num ?? 0) + 1

  const { data, error } = await supabase
    .from('projects')
    .insert({ ...input, order_num: nextOrder })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<Project> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('projects')
    .update(input)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteProject(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) throw error
}

export async function updateWeeklyConfig(
  weekStart: string,
  weekEnd: string
): Promise<WeeklyConfig> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('weekly_config')
    .upsert({ id: 1, week_start: weekStart, week_end: weekEnd })
    .select()
    .single()
  if (error) throw error
  return data
}
