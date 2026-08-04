import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const SESSION_COOKIE_NAME =
  process.env.NEXT_PUBLIC_SESSION_COOKIE_NAME ?? 'pm_sid';

// Chequeo de UX únicamente: evita el flash del dashboard antes de rebotar a un
// usuario obviamente no logueado. No valida la cookie (es opaca para Next.js y
// corre en Edge sin acceso al store de sesiones de Nest), así que no es el
// límite de seguridad real — eso lo dan SessionAuthGuard/RolesGuard en la API
// y el useSession() del lado del cliente.
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.redirect(`${API_URL}/auth/login`);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
