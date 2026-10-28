'use client';

import { useState } from 'react';
import Link from 'next/link';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { crearTema } from '@penalmind/ui';

// Tema del sistema de diseño con next/link como enlace por defecto, para que
// Link, Button href y ButtonBase href naveguen sin recargar la página.
const tema = crearTema({ linkComponent: Link });

export function Providers({ children }: { children: React.ReactNode }) {
  // useState garantiza que el QueryClient se cree una sola vez por sesión de navegador
  // (si se creara fuera del componente, se compartiría entre requests en el server).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minuto
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={tema} defaultMode="system">
        <CssBaseline enableColorScheme />
        <QueryClientProvider client={queryClient}>
          {children}
          {/* Abajo a la izquierda; el indicador de Next va a la derecha (next.config). */}
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
        </QueryClientProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
