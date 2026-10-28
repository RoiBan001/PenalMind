import type { Metadata } from 'next';

// Título de la pestaña: "Chat IA · PenalMind" (plantilla en app/layout.tsx).
export const metadata: Metadata = { title: 'Chat IA' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
