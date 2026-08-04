'use client';

import { useUIStore } from '@/stores/ui-store';
import { useSession } from '@/hooks/use-session';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export function Header() {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const { user, isAuthenticated, isLoading } = useSession();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-md p-2 text-neutral-500 hover:bg-neutral-100"
          aria-label="Alternar menú lateral"
        >
          ☰
        </button>
        <span className="text-sm font-semibold text-neutral-900">PenalMind</span>
      </div>

      {isLoading ? (
        <div className="text-sm text-neutral-400">Cargando...</div>
      ) : isAuthenticated ? (
        <div className="flex items-center gap-3">
          <span className="text-sm text-neutral-700">{user?.name ?? user?.username}</span>
          <a
            href={`${API_URL}/auth/logout`}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-neutral-500 hover:bg-neutral-100"
          >
            Cerrar sesión
          </a>
        </div>
      ) : (
        <a
          href={`${API_URL}/auth/login`}
          className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Iniciar sesión
        </a>
      )}
    </header>
  );
}
