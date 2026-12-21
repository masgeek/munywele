import { NextResponse, type NextRequest } from 'next/server'

import { isLocale, localeCookie, matchLocale } from '@/i18n/config'

/**
 * Every public page lives under /en or /sw. Unprefixed paths are redirected
 * to the visitor's language: the remembered cookie first, then Accept-Language.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1]

  if (isLocale(first)) {
    const response = NextResponse.next()

    if (request.cookies.get(localeCookie)?.value !== first) {
      response.cookies.set(localeCookie, first, {
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
        sameSite: 'lax',
      })
    }

    return response
  }

  const remembered = request.cookies.get(localeCookie)?.value
  const locale = isLocale(remembered)
    ? remembered
    : matchLocale(request.headers.get('accept-language'))

  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`

  return NextResponse.redirect(url)
}

export const config = {
  // Skip the admin, API, preview routes, Next internals and any path with a file extension.
  matcher: ['/((?!admin(?:/|$)|api(?:/|$)|healthz(?:/|$)|next(?:/|$)|_next/|.*\\..*).*)'],
}
