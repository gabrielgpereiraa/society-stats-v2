import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { criarClienteSupabaseMiddleware } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })
  const supabase = criarClienteSupabaseMiddleware(request, response)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const estaEmRotaAdmin = request.nextUrl.pathname.startsWith('/admin')
  const estaNoLogin = request.nextUrl.pathname.startsWith('/auth/login')

  if (estaEmRotaAdmin && !user) {
    const urlLogin = new URL('/auth/login', request.url)
    urlLogin.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(urlLogin)
  }

  if (estaNoLogin && user) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/auth/login'],
}
