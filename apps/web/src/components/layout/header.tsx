'use client';

import { useUIStore } from '@/stores/ui-store';

export function Header() {
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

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

      {/* Placeholder: menú de usuario / logout, se conecta cuando se integre Keycloak */}
      <div className="text-sm text-neutral-400">Usuario</div>
    </header>
  );
}
