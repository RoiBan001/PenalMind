import type { Metadata } from 'next';

// Título de la pestaña: "Documentos · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Documentos' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
