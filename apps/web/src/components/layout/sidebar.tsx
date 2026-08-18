'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/stores/ui-store';
import { useSession } from '@/hooks/use-session';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/clientes', label: 'Clientes' },
  { href: '/expedientes', label: 'Expedientes' },
  { href: '/documentos', label: 'Documentos' },
  { href: '/jurisprudencia', label: 'Jurisprudencia' },
  { href: '/ia', label: 'Chat IA' },
  { href: '/reportes', label: 'Reportes' },
  { href: '/personas', label: 'Personas', adminOnly: true },
  { href: '/usuarios', label: 'Usuarios', adminOnly: true },
];

export function Sidebar() {
  const isSidebarOpen = useUIStore((state) => state.isSidebarOpen);
  const pathname = usePathname();
  const { roles } = useSession();
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || roles.includes('admin'),
  );

  return (
    <aside
      className={`shrink-0 border-r border-neutral-200 bg-white transition-all duration-200 ${
        isSidebarOpen ? 'w-60' : 'w-0 overflow-hidden'
      }`}
    >
      <nav className="flex flex-col gap-1 p-4">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
