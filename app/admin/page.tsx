import { redirect } from 'next/navigation'
import { getCurrentUserRole, getAllUserApprovals } from '@/lib/auth'
import { approveUser, rejectUser, setAdminRole, setApprovedRole } from './actions'
import type { UserApproval } from '@/lib/types'

const ROLE_LABEL: Record<string, string> = {
  pending: '대기',
  approved: '승인됨',
  admin: '관리자',
}

const ROLE_BADGE: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  admin: 'bg-blue-100 text-blue-800',
}

export default async function AdminPage() {
  const role = await getCurrentUserRole()
  if (role !== 'admin') redirect('/')

  const users: UserApproval[] = await getAllUserApprovals()
  const pending = users.filter(u => u.role === 'pending')
  const others = users.filter(u => u.role !== 'pending')

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-8">사용자 관리</h1>

        {pending.length > 0 && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">승인 대기 ({pending.length})</h2>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {pending.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-4">전체 사용자</h2>
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {others.length === 0 ? (
              <p className="p-6 text-sm text-gray-400">사용자가 없습니다.</p>
            ) : (
              others.map((user) => <UserRow key={user.id} user={user} />)
            )}
          </div>
        </section>

        <div className="mt-8">
          <a href="/" className="text-sm text-gray-400 underline hover:text-gray-600">
            ← 대시보드로
          </a>
        </div>
      </div>
    </div>
  )
}

function UserRow({ user }: { user: UserApproval }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b last:border-b-0">
      <div>
        <p className="text-sm font-medium text-gray-800">{user.email}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {new Date(user.created_at).toLocaleDateString('ko-KR')}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${ROLE_BADGE[user.role]}`}>
          {ROLE_LABEL[user.role]}
        </span>
        <div className="flex gap-2">
          {user.role === 'pending' && (
            <form action={approveUser.bind(null, user.id)}>
              <button className="text-xs px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600">
                승인
              </button>
            </form>
          )}
          {user.role === 'approved' && (
            <form action={setAdminRole.bind(null, user.id)}>
              <button className="text-xs px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                관리자로
              </button>
            </form>
          )}
          {user.role === 'admin' && (
            <form action={setApprovedRole.bind(null, user.id)}>
              <button className="text-xs px-3 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
                권한 낮추기
              </button>
            </form>
          )}
          {user.role === 'pending' && (
            <form action={rejectUser.bind(null, user.id)}>
              <button className="text-xs px-3 py-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200">
                거절
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
