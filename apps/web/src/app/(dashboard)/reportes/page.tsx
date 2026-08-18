'use client';

import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useReportesQuery } from '@/hooks/use-reportes';
import { canWrite } from '@/lib/permissions';
import { EstadoReporte } from '@/types/reporte';
import { ESTADO_REPORTE_LABELS, TIPO_REPORTE_LABELS } from '@/types/labels';

export default function ReportesPage() {
  const { roles } = useSession();
  const { data: reportes, isLoading, isError } = useReportesQuery();

  return (
    <Box>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Reportes
        </Typography>
        {canWrite(roles) && (
          <Button component={Link} href="/reportes/nuevo" variant="contained">
            Nuevo reporte
          </Button>
        )}
      </Box>

      {isLoading && (
        <Typography color="text.secondary">Cargando reportes...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar los reportes.
        </Typography>
      )}
      {reportes && reportes.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay reportes registrados.
        </Typography>
      )}

      {reportes && reportes.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Título</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportes.map((reporte) => (
                <TableRow key={reporte.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/reportes/${reporte.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {reporte.titulo}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {reporte.expediente?.cliente
                      ? `${reporte.expediente.cliente.nombres} ${reporte.expediente.cliente.apellidos}`
                      : '—'}
                  </TableCell>
                  <TableCell>{TIPO_REPORTE_LABELS[reporte.tipo]}</TableCell>
                  <TableCell>
                    <Chip
                      label={ESTADO_REPORTE_LABELS[reporte.estado]}
                      size="small"
                      color={
                        reporte.estado === EstadoReporte.FINALIZADO
                          ? 'success'
                          : 'default'
                      }
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
