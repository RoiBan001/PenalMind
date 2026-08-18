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
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import { canWrite } from '@/lib/permissions';
import { EstadoExpediente } from '@/types/expediente';
import { ESTADO_EXPEDIENTE_LABELS, ETAPA_PROCESAL_LABELS } from '@/types/labels';

export default function ExpedientesPage() {
  const { roles } = useSession();
  const { data: expedientes, isLoading, isError } = useExpedientesQuery();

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
          Expedientes
        </Typography>
        {canWrite(roles) && (
          <Button
            component={Link}
            href="/expedientes/nuevo"
            variant="contained"
          >
            Nuevo expediente
          </Button>
        )}
      </Box>

      {isLoading && (
        <Typography color="text.secondary">Cargando expedientes...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar los expedientes.
        </Typography>
      )}
      {expedientes && expedientes.length === 0 && (
        <Typography color="text.secondary">
          Todavía no tienes expedientes asignados o compartidos.
        </Typography>
      )}

      {expedientes && expedientes.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Radicado</TableCell>
                <TableCell>Etapa procesal</TableCell>
                <TableCell>Responsable</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {expedientes.map((expediente) => (
                <TableRow key={expediente.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/expedientes/${expediente.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {expediente.cliente
                        ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
                        : '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>{expediente.numeroRadicado || '—'}</TableCell>
                  <TableCell>
                    {ETAPA_PROCESAL_LABELS[expediente.etapaProcesal]}
                  </TableCell>
                  <TableCell>
                    {expediente.abogadoResponsable
                      ? `${expediente.abogadoResponsable.nombre} ${expediente.abogadoResponsable.apellido}`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={ESTADO_EXPEDIENTE_LABELS[expediente.estado]}
                      size="small"
                      color={
                        expediente.estado === EstadoExpediente.ACTIVO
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
