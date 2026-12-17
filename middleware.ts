import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isBlockedBulkCrawler } from './lib/crawlerAccess'

export function middleware(request: NextRequest) {
  // Crawlers must be able to read their crawling instructions.
  if (request.nextUrl.pathname === '/robots.txt') return NextResponse.next()
  if (isBlockedBulkCrawler(request.headers.get('user-agent'))) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: { 'Cache-Control': 'private, no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/webpack-hmr).*)'],
}
