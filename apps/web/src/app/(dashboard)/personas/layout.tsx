import type { Metadata } from 'next';

// Título de la pestaña: "Personas · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Personas' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
