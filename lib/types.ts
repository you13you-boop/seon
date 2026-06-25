export type SectionType = '개찰' | '진행중'

export interface Project {
  id: string
  order_num: number
  section: SectionType
  name: string
  director: string | null
  submitted_at: string | null
  presented_at: string | null
  bid_opened_at: string | null
  amount: number | null
  note: string | null
  created_at: string
  updated_at: string
}

export interface WeeklyConfig {
  id: number
  week_start: string
  week_end: string
  updated_at: string
}

export type ProjectInput = Pick<
  Project,
  'name' | 'director' | 'submitted_at' | 'presented_at' | 'bid_opened_at' | 'amount' | 'note'
>

export type UserRole = 'pending' | 'approved' | 'admin'

export interface UserApproval {
  id: string
  email: string
  role: UserRole
  created_at: string
}
