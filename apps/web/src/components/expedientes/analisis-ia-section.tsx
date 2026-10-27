'use client';

import { useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  List,
  ListItemButton,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useAnalizarExpediente } from '@/hooks/use-analisis';
import { TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';

export function AnalisisIaSection({
  expedienteId,
  canContribute,
}: {
  expedienteId: string;
  canContribute: boolean;
}) {
  const analizar = useAnalizarExpediente(expedienteId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <Box sx={{ mt: 5 }}>
      <Stack
        direction="row"
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Análisis con IA
        </Typography>
        {canContribute && (
          <Button
            size="small"
            variant="outlined"
            disabled={analizar.isPending}
            onClick={async () => {
              setErrorMessage(null);
              try {
                await analizar.mutateAsync();
              } catch (error) {
                setErrorMessage(
                  isAxiosError(error)
                    ? (error.response?.data?.message ??
                        'No se pudo generar el análisis.')
                    : 'No se pudo generar el análisis.',
                );
              }
            }}
          >
            {analizar.isPending ? 'Analizando...' : 'Analizar'}
          </Button>
        )}
      </Stack>

      {!analizar.data && !analizar.isPending && !errorMessage && (
        <Typography color="text.secondary">
          Genera un análisis a partir de los documentos del expediente: hechos,
          tipificación penal preliminar y jurisprudencia relacionada.
        </Typography>
      )}

      {analizar.isPending && (
        <Typography color="text.secondary">
          Extrayendo hechos y buscando precedentes relevantes, esto puede tardar un
          momento...
        </Typography>
      )}

      {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

      {analizar.data && (
        <Stack spacing={3}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Hechos
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {analizar.data.hechos}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Tipificación penal preliminar
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {analizar.data.tipificacionPenal}
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Informe comparativo
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {analizar.data.informe}
            </Typography>
          </Paper>

          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Precedentes considerados
            </Typography>
            {analizar.data.precedentes.length === 0 ? (
              <Typography color="text.secondary">
                No se encontraron precedentes relacionados en el acervo de
                jurisprudencia.
              </Typography>
            ) : (
              <List sx={{ border: 1, borderColor: 'divider', borderRadius: 1, py: 0 }}>
                {analizar.data.precedentes.map((precedente) => (
                  <ListItemButton
                    key={precedente.id}
                    component={Link}
                    href={`/jurisprudencia/${precedente.id}`}
                    divider
                    sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
                  >
                    <Box>
                      <Typography sx={{ fontWeight: 500 }}>
                        {precedente.identificador}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {TIPO_JURISPRUDENCIA_LABELS[precedente.tipo]}
                        {precedente.tema ? ` · ${precedente.tema}` : ''}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${Math.round((1 - precedente.distancia) * 100)}% relevante`}
                      size="small"
                    />
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        </Stack>
      )}
    </Box>
  );
}
