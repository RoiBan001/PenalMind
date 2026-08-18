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
import { ROLE_LABELS } from '@/types/role';
import { usePersonasQuery } from '@/hooks/use-personas';

export default function PersonasPage() {
  const { data: personas, isLoading, isError } = usePersonasQuery();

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
          Personas
        </Typography>
        <Button component={Link} href="/personas/nuevo" variant="contained">
          Nueva persona
        </Button>
      </Box>

      {isLoading && (
        <Typography color="text.secondary">Cargando personas...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar las personas. ¿Tienes permisos de
          administrador?
        </Typography>
      )}
      {personas && personas.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay personas registradas.
        </Typography>
      )}

      {personas && personas.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Correo</TableCell>
                <TableCell>Teléfono</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell>Cuenta</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {personas.map((persona) => (
                <TableRow key={persona.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/personas/${persona.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {persona.nombre} {persona.apellido}
                    </Typography>
                  </TableCell>
                  <TableCell>{persona.correo}</TableCell>
                  <TableCell>{persona.telefono || '—'}</TableCell>
                  <TableCell>
                    <Chip label={ROLE_LABELS[persona.rol]} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={persona.usuario ? 'Con cuenta' : 'Sin cuenta'}
                      size="small"
                      color={persona.usuario ? 'success' : 'default'}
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
