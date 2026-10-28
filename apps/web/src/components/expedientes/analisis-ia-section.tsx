'use client';

import { useState } from 'react';
import { Alert, Box, Button, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import { EstadoVacio, Etiqueta, LecturaJuridica, ListaRegistros, Seccion } from '@penalmind/ui';
import { useAnalizarExpediente } from '@/hooks/use-analisis';
import { mensajeError } from '@/lib/estados';
import { TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';

function Bloque({ titulo, children }: { titulo: string; children: string }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h3" sx={{ mb: 1.5 }}>
        {titulo}
      </Typography>
      <LecturaJuridica preservarSaltos>{children}</LecturaJuridica>
    </Paper>
  );
}

export function AnalisisIaSection({
  expedienteId,
  canContribute,
}: {
  expedienteId: string;
  canContribute: boolean;
}) {
  const analizar = useAnalizarExpediente(expedienteId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ejecutar = async () => {
    setErrorMessage(null);
    try {
      await analizar.mutateAsync();
    } catch (error) {
      setErrorMessage(mensajeError(error, 'No se pudo generar el análisis. Inténtalo de nuevo en unos minutos.'));
    }
  };

  return (
    <Seccion
      id="analisis"
      titulo="Análisis con IA"
      acciones={
        canContribute &&
        analizar.data && (
          <Button variant="outlined" onClick={ejecutar} disabled={analizar.isPending}>
            {analizar.isPending ? 'Analizando…' : 'Volver a analizar'}
          </Button>
        )
      }
    >
      {!analizar.data && !analizar.isPending && (
        <EstadoVacio
          compacto
          titulo="Analiza el caso con IA"
          descripcion="A partir de los documentos del expediente: hechos, tipificación penal preliminar y jurisprudencia colombiana relacionada."
          accion={
            canContribute && (
              <Button variant="contained" startIcon={<AutoAwesomeOutlined />} onClick={ejecutar}>
                Analizar expediente
              </Button>
            )
          }
        />
      )}

      {analizar.isPending && (
        <Paper variant="outlined" sx={{ p: 3 }} aria-busy="true" aria-live="polite">
          <Typography sx={{ mb: 1.5 }}>Extrayendo hechos y buscando precedentes relevantes…</Typography>
          <LinearProgress aria-label="Analizando expediente" />
        </Paper>
      )}

      {errorMessage && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {errorMessage}
        </Alert>
      )}

      {analizar.data && !analizar.isPending && (
        <Stack spacing={2}>
          <Box>
            <Etiqueta tono="laton" icono={<AutoAwesomeOutlined aria-hidden />}>
              Generado con IA, verifícalo antes de usarlo
            </Etiqueta>
          </Box>
          <Bloque titulo="Hechos">{analizar.data.hechos}</Bloque>
          <Bloque titulo="Tipificación penal preliminar">{analizar.data.tipificacionPenal}</Bloque>
          <Bloque titulo="Informe comparativo">{analizar.data.informe}</Bloque>

          <Box>
            <Typography variant="h3" sx={{ mb: 1.5 }}>
              Precedentes considerados
            </Typography>
            {analizar.data.precedentes.length === 0 ? (
              <EstadoVacio
                compacto
                titulo="Sin precedentes relacionados"
                descripcion="No se encontró jurisprudencia aplicable en el acervo. Prueba sincronizar la jurisprudencia o agregar documentos al expediente."
              />
            ) : (
              <ListaRegistros
                etiqueta="Precedentes considerados"
                registros={analizar.data.precedentes.map((p) => ({
                  clave: p.id,
                  href: `/jurisprudencia/${p.id}`,
                  titulo: p.identificador,
                  detalle: [TIPO_JURISPRUDENCIA_LABELS[p.tipo], p.tema].filter(Boolean).join(', '),
                  extra: <Etiqueta tono="neutro">{Math.round((1 - p.distancia) * 100)}% relevante</Etiqueta>,
                }))}
              />
            )}
          </Box>
        </Stack>
      )}
    </Seccion>
  );
}
