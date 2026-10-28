import type { Metadata } from 'next';

// Título de la pestaña: "Reportes · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Reportes' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
