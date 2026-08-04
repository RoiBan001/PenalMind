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
import { useClientesQuery } from '@/hooks/use-clientes';
import { canWrite } from '@/lib/permissions';
import { EstadoCliente } from '@/types/cliente';
import { ESTADO_CLIENTE_LABELS, TIPO_DOCUMENTO_LABELS } from '@/types/labels';

export default function ClientesPage() {
  const { roles } = useSession();
  const { data: clientes, isLoading, isError } = useClientesQuery();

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
          Clientes
        </Typography>
        {canWrite(roles) && (
          <Button component={Link} href="/clientes/nuevo" variant="contained">
            Nuevo cliente
          </Button>
        )}
      </Box>

      {isLoading && (
        <Typography color="text.secondary">Cargando clientes...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar los clientes.
        </Typography>
      )}
      {clientes && clientes.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay clientes registrados.
        </Typography>
      )}

      {clientes && clientes.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Documento</TableCell>
                <TableCell>Ciudad</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {clientes.map((cliente) => (
                <TableRow key={cliente.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/clientes/${cliente.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {cliente.nombres} {cliente.apellidos}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {TIPO_DOCUMENTO_LABELS[cliente.tipoDocumento]} ·{' '}
                    {cliente.numeroDocumento}
                  </TableCell>
                  <TableCell>{cliente.ciudad || '—'}</TableCell>
                  <TableCell>
                    <Chip
                      label={ESTADO_CLIENTE_LABELS[cliente.estado]}
                      size="small"
                      color={
                        cliente.estado === EstadoCliente.ACTIVO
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
