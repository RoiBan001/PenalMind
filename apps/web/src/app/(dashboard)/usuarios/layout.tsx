import type { Metadata } from 'next';

// Título de la pestaña: "Usuarios · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Usuarios' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
