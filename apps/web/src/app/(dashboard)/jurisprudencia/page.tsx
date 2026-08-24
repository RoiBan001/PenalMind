'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useSession } from '@/hooks/use-session';
import {
  useJurisprudenciasQuery,
  useReintentarEmbeddings,
  useSincronizarJurisprudencia,
} from '@/hooks/use-jurisprudencia';
import { canWrite, isAdmin } from '@/lib/permissions';
import { TIPO_JURISPRUDENCIA_LABELS, FUENTE_JURISPRUDENCIA_LABELS } from '@/types/labels';

export default function JurisprudenciaPage() {
  const { roles } = useSession();
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const { data: jurisprudencias, isLoading, isError } = useJurisprudenciasQuery(query);
  const sincronizar = useSincronizarJurisprudencia();
  const reintentar = useReintentarEmbeddings();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{
          mb: 3,
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Jurisprudencia
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          {isAdmin(roles) && (
            <Button
              variant="outlined"
              disabled={sincronizar.isPending}
              onClick={async () => {
                setStatusMessage(null);
                setErrorMessage(null);
                try {
                  const resultado = await sincronizar.mutateAsync();
                  setStatusMessage(
                    `Sincronización completa: ${resultado.corteConstitucional} de Corte Constitucional, ${resultado.suinJuriscol} de SUIN Juriscol.`,
                  );
                } catch (error) {
                  setErrorMessage(
                    isAxiosError(error)
                      ? (error.response?.data?.message ??
                          'No se pudo sincronizar con datos.gov.co.')
                      : 'No se pudo sincronizar con datos.gov.co.',
                  );
                }
              }}
            >
              {sincronizar.isPending ? 'Sincronizando...' : 'Sincronizar'}
            </Button>
          )}
          {isAdmin(roles) && (
            <Button
              variant="outlined"
              disabled={reintentar.isPending}
              onClick={async () => {
                setStatusMessage(null);
                setErrorMessage(null);
                try {
                  const resultado = await reintentar.mutateAsync();
                  setStatusMessage(
                    `Se reintentaron ${resultado.reintentadas} embeddings pendientes.`,
                  );
                } catch (error) {
                  setErrorMessage(
                    isAxiosError(error)
                      ? (error.response?.data?.message ??
                          'No se pudieron reintentar los embeddings.')
                      : 'No se pudieron reintentar los embeddings.',
                  );
                }
              }}
            >
              {reintentar.isPending ? 'Reintentando...' : 'Reintentar embeddings'}
            </Button>
          )}
          {canWrite(roles) && (
            <Button component={Link} href="/jurisprudencia/nuevo" variant="contained">
              Nueva jurisprudencia
            </Button>
          )}
        </Stack>
      </Stack>

      <Paper
        variant="outlined"
        component="form"
        sx={{ p: 2, mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(searchInput.trim());
        }}
      >
        <TextField
          fullWidth
          size="small"
          label="Búsqueda semántica"
          placeholder="Ej. hurto calificado con violencia sobre las cosas"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <Button type="submit" variant="outlined">
          Buscar
        </Button>
        {query && (
          <Button
            onClick={() => {
              setSearchInput('');
              setQuery('');
            }}
          >
            Limpiar
          </Button>
        )}
      </Paper>

      {statusMessage && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setStatusMessage(null)}>
          {statusMessage}
        </Alert>
      )}
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorMessage(null)}>
          {errorMessage}
        </Alert>
      )}

      {isLoading && (
        <Typography color="text.secondary">Cargando jurisprudencia...</Typography>
      )}
      {isError && (
        <Typography color="error">No se pudo cargar la jurisprudencia.</Typography>
      )}
      {jurisprudencias && jurisprudencias.length === 0 && (
        <Typography color="text.secondary">
          {query
            ? 'No se encontraron resultados para esa búsqueda.'
            : 'Todavía no hay jurisprudencia registrada.'}
        </Typography>
      )}

      {jurisprudencias && jurisprudencias.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Identificador</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Corporación</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Tema</TableCell>
                <TableCell>Fuente</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jurisprudencias.map((jurisprudencia) => (
                <TableRow key={jurisprudencia.id} hover>
                  <TableCell>
                    <Typography
                      component={Link}
                      href={`/jurisprudencia/${jurisprudencia.id}`}
                      color="text.primary"
                      sx={{
                        fontWeight: 500,
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      {jurisprudencia.identificador}
                    </Typography>
                  </TableCell>
                  <TableCell>{TIPO_JURISPRUDENCIA_LABELS[jurisprudencia.tipo]}</TableCell>
                  <TableCell>{jurisprudencia.corporacion || '—'}</TableCell>
                  <TableCell>{jurisprudencia.fecha || '—'}</TableCell>
                  <TableCell>{jurisprudencia.tema || '—'}</TableCell>
                  <TableCell>
                    <Chip
                      label={FUENTE_JURISPRUDENCIA_LABELS[jurisprudencia.fuente]}
                      size="small"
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
