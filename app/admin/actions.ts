'use server'

import { revalidatePath } from 'next/cache'
import { updateUserRole } from '@/lib/auth'
import type { UserRole } from '@/lib/types'

export async function approveUser(userId: string) {
  await updateUserRole(userId, 'approved')
  revalidatePath('/admin')
}

export async function rejectUser(userId: string) {
  await updateUserRole(userId, 'pending')
  revalidatePath('/admin')
}

export async function setAdminRole(userId: string) {
  await updateUserRole(userId, 'admin')
  revalidatePath('/admin')
}

export async function setApprovedRole(userId: string) {
  await updateUserRole(userId, 'approved')
  revalidatePath('/admin')
}
