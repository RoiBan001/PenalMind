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
import { useAllDocumentosQuery } from '@/hooks/use-documentos';
import { ESTADO_OCR_LABELS } from '@/types/labels';

export default function DocumentosPage() {
  const { data: documentos, isLoading, isError } = useAllDocumentosQuery();

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Documentos
      </Typography>

      {isLoading && (
        <Typography color="text.secondary">Cargando documentos...</Typography>
      )}
      {isError && (
        <Typography color="error">
          No se pudieron cargar los documentos.
        </Typography>
      )}
      {documentos && documentos.length === 0 && (
        <Typography color="text.secondary">
          Todavía no hay documentos. Ve a un expediente para subir el primero.
        </Typography>
      )}

      {documentos && documentos.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Categoría</TableCell>
                <TableCell>Versiones</TableCell>
                <TableCell>OCR</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {documentos.map((documento) => {
                const ultima = documento.versiones.reduce(
                  (max, v) => (v.version > (max?.version ?? 0) ? v : max),
                  documento.versiones[0],
                );
                return (
                  <TableRow key={documento.id} hover>
                    <TableCell>
                      <Typography
                        component={Link}
                        href={`/documentos/${documento.id}`}
                        color="text.primary"
                        sx={{
                          fontWeight: 500,
                          textDecoration: 'none',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {documento.nombre}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {documento.expediente?.cliente
                        ? `${documento.expediente.cliente.nombres} ${documento.expediente.cliente.apellidos}`
                        : '—'}
                    </TableCell>
                    <TableCell>{documento.categoria || '—'}</TableCell>
                    <TableCell>{documento.versiones.length}</TableCell>
                    <TableCell>
                      {ultima && (
                        <Chip
                          label={ESTADO_OCR_LABELS[ultima.estadoOcr]}
                          size="small"
                          color={
                            ultima.estadoOcr === 'COMPLETADO' ? 'success' : 'default'
                          }
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
