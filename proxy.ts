import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createSupabaseMiddlewareClient } from '@/lib/supabase-proxy'

const PUBLIC_PATHS = ['/login', '/pending', '/auth/callback']

export async function proxy(request: NextRequest) {
  const response = NextResponse.next()
  const supabase = createSupabaseMiddlewareClient(request, response)

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  if (PUBLIC_PATHS.some(p => path.startsWith(p))) {
    if (path === '/login' && user) {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return response
  }

  if (!user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  const { data: approval } = await supabase
    .from('user_approvals')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = approval?.role

  if (!role || role === 'pending') {
    return NextResponse.redirect(new URL('/pending', request.url))
  }

  if (path.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.svg|.*\\.ico).*)'],
}
