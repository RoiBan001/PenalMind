import type { Metadata } from 'next';

// Título de la pestaña: "Clientes · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Clientes' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
