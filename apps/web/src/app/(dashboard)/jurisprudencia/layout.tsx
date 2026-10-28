import type { Metadata } from 'next';

// Título de la pestaña: "Jurisprudencia · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Jurisprudencia' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
