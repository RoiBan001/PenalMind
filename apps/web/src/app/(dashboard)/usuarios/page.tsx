'use client';

import Link from 'next/link';
import {
  Box,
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
import { useUsuariosQuery } from '@/hooks/use-usuarios';

export default function UsuariosPage() {
  const { data: usuarios, isLoading, isError } = useUsuariosQuery();

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Usuarios
      </Typography>

      {isLoading && (
        <Typography color="text.secondary">Cargando usuarios...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar los usuarios. ¿Tienes permisos de
          administrador?
        </Typography>
      )}
      {usuarios && usuarios.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay cuentas de usuario. Ve a Personas y vincula una
          cuenta.
        </Typography>
      )}

      {usuarios && usuarios.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Usuario</TableCell>
                <TableCell>Persona</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {usuarios.map((usuario) => (
                <TableRow key={usuario.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/usuarios/${usuario.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {usuario.username}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {usuario.persona
                      ? `${usuario.persona.nombre} ${usuario.persona.apellido}`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    {usuario.persona ? ROLE_LABELS[usuario.persona.rol] : '—'}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={usuario.enabled ? 'Activo' : 'Inactivo'}
                      size="small"
                      color={usuario.enabled ? 'success' : 'default'}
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
