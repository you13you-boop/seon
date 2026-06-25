'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useRouter } from 'next/navigation'

export default function PendingPage() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-2xl shadow-md p-10 flex flex-col items-center gap-6 w-full max-w-sm text-center">
        <div className="text-4xl">⏳</div>
        <h1 className="text-xl font-bold text-gray-800">승인 대기 중</h1>
        <p className="text-sm text-gray-500">
          관리자의 승인을 기다리고 있습니다.
          <br />
          승인 후 다시 로그인해 주세요.
        </p>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 underline hover:text-gray-600"
        >
          다른 계정으로 로그인
        </button>
      </div>
    </div>
  )
}
