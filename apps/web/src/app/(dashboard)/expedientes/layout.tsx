import type { Metadata } from 'next';

// Título de la pestaña: "Expedientes · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Expedientes' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
