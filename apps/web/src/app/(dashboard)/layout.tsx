import { Suspense } from 'react';
import { Box } from '@mui/material';
import { CargandoDetalle } from '@penalmind/ui';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { SaltarContenido } from '@/components/layout/saltar-contenido';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh', bgcolor: 'var(--pm-lienzo)' }}>
      <SaltarContenido />
      <Header />
      <Sidebar />
      <Box
        component="main"
        id="contenido"
        tabIndex={-1}
        sx={{
          flex: 1,
          minWidth: 0,
          pt: 'calc(var(--pm-alto-header) + var(--pm-space-6))',
          pb: 8,
          px: { xs: 2, sm: 3, lg: 5 },
          outline: 'none',
        }}
      >
        <Box sx={{ maxWidth: 1240, mx: 'auto' }}>
          {/* Requerido por useSearchParams (filtros en la URL) en el prerender. */}
          <Suspense fallback={<CargandoDetalle />}>{children}</Suspense>
        </Box>
      </Box>
    </Box>
  );
}
