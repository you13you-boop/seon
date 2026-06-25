import type { UserRole, UserApproval } from './types'
import { createSupabaseServerClient } from './supabase-server'

export async function getCurrentUserRole(): Promise<UserRole | null> {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('user_approvals')
    .select('role')
    .eq('id', user.id)
    .single()

  return (data?.role as UserRole) ?? null
}

export async function getAllUserApprovals(): Promise<UserApproval[]> {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from('user_approvals')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase
    .from('user_approvals')
    .update({ role })
    .eq('id', userId)
  if (error) throw error
}
