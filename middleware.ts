import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Adicionar pathname aos headers para que o layout possa acessar
  response.headers.set('x-pathname', request.nextUrl.pathname);
  
  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/sales/:path*',
    '/operations/:path*',
    '/users/:path*',
    '/commissions/:path*',
    '/goals/:path*',
  ],
};
