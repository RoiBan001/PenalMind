'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import SyncOutlined from '@mui/icons-material/SyncOutlined';
import {
  CargandoLista,
  EstadoVacio,
  ErrorCarga,
  Etiqueta,
  formatFecha,
  formatNumero,
  PageHeader,
  Radicado,
  TablaResponsiva,
  type Columna,
} from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useJurisprudenciasQuery, useSincronizarJurisprudencia } from '@/hooks/use-jurisprudencia';
import { canWrite, isAdmin } from '@/lib/permissions';
import { mensajeError } from '@/lib/estados';
import { FUENTE_JURISPRUDENCIA_LABELS, TIPO_JURISPRUDENCIA_LABELS } from '@/types/labels';
import { TipoJurisprudencia, type Jurisprudencia } from '@/types/jurisprudencia';

type ConRelevancia = Jurisprudencia & { distancia?: number };

// La key reinicia el campo cuando ?q= cambia desde fuera (busqueda global).
export default function JurisprudenciaPage() {
  const query = useSearchParams().get('q') ?? '';
  return <JurisprudenciaContenido key={query} query={query} />;
}

function JurisprudenciaContenido({ query }: { query: string }) {
  const { roles } = useSession();
  const router = useRouter();
  const [texto, setTexto] = useState(query);
  const [tipo, setTipo] = useState<TipoJurisprudencia | 'TODOS'>('TODOS');
  const { data, isLoading, isError, refetch, isFetching } = useJurisprudenciasQuery(query);
  const sincronizar = useSincronizarJurisprudencia();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const buscar = (valor: string) => {
    const limpio = valor.trim();
    router.replace(limpio ? `/jurisprudencia?q=${encodeURIComponent(limpio)}` : '/jurisprudencia', { scroll: false });
  };

  const jurisprudencias = data as ConRelevancia[] | undefined;
  const filtradas = useMemo(
    () => (jurisprudencias ?? []).filter((j) => tipo === 'TODOS' || j.tipo === tipo),
    [jurisprudencias, tipo],
  );

  const columnas: Columna<ConRelevancia>[] = [
    {
      clave: 'identificador',
      encabezado: 'Identificador',
      principal: true,
      celda: (j) => <Radicado valor={j.identificador} />,
    },
    { clave: 'tipo', encabezado: 'Tipo', esencial: true, celda: (j) => TIPO_JURISPRUDENCIA_LABELS[j.tipo] },
    { clave: 'corporacion', encabezado: 'Corporación', celda: (j) => j.corporacion || '—' },
    {
      clave: 'fecha',
      encabezado: 'Fecha',
      esencial: true,
      numerica: true,
      celda: (j) => (j.fecha ? <time dateTime={j.fecha}>{formatFecha(j.fecha)}</time> : '—'),
    },
    {
      clave: 'tema',
      encabezado: 'Tema',
      esencial: true,
      celda: (j) => (
        <Box component="span" sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {j.tema || '—'}
        </Box>
      ),
    },
    query
      ? {
          clave: 'relevancia',
          encabezado: 'Relevancia',
          esencial: true,
          celda: (j) =>
            j.distancia !== undefined ? (
              <Etiqueta tono="laton">{Math.round((1 - j.distancia) * 100)}%</Etiqueta>
            ) : (
              '—'
            ),
        }
      : {
          clave: 'fuente',
          encabezado: 'Fuente',
          celda: (j) => <Etiqueta tono="neutro">{FUENTE_JURISPRUDENCIA_LABELS[j.fuente]}</Etiqueta>,
        },
  ];

  return (
    <Box>
      <PageHeader
        titulo="Jurisprudencia"
        descripcion="Sentencias de la Corte Constitucional y la Sala de Casación Penal, y legislación penal colombiana."
        acciones={
          <>
            {isAdmin(roles) && (
              <Button
                variant="outlined"
                startIcon={<SyncOutlined />}
                disabled={sincronizar.isPending}
                onClick={async () => {
                  setStatusMessage(null);
                  setErrorMessage(null);
                  try {
                    const r = await sincronizar.mutateAsync();
                    const total = r.corteConstitucional + r.suinJuriscol + r.casacionPenal;
                    setStatusMessage(
                      total === 0
                        ? 'Sincronización completa: el acervo ya estaba al día, no hay registros nuevos.'
                        : `Sincronización completa: ${r.corteConstitucional} de la Corte Constitucional, ${r.suinJuriscol} de SUIN Juriscol y ${r.casacionPenal} de Casación Penal.`,
                    );
                  } catch (error) {
                    setErrorMessage(mensajeError(error, 'No se pudo sincronizar con las fuentes oficiales. Inténtalo de nuevo más tarde.'));
                  }
                }}
              >
                {sincronizar.isPending ? 'Sincronizando…' : 'Sincronizar'}
              </Button>
            )}
            {canWrite(roles) && (
              <Button href="/jurisprudencia/nuevo" variant="contained" startIcon={<AddOutlined />}>
                Nueva jurisprudencia
              </Button>
            )}
          </>
        }
      />

      <Paper
        variant="outlined"
        component="form"
        role="search"
        sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}
        onSubmit={(e) => {
          e.preventDefault();
          buscar(texto);
        }}
      >
        <Box sx={{ display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' } }}>
          <TextField
            fullWidth
            type="search"
            autoComplete="off"
            label="Buscar por tema, hechos o norma"
            placeholder="Hurto calificado con violencia sobre las cosas…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            startIcon={<AutoAwesomeOutlined />}
            disabled={isFetching && Boolean(query)}
            sx={{ flexShrink: 0, minHeight: 56 }}
          >
            {isFetching && query ? 'Buscando…' : 'Buscar con IA'}
          </Button>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
          Claude traduce tu consulta a términos jurídicos y ordena los resultados por relevancia.
        </Typography>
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

      {isLoading && <CargandoLista etiqueta={query ? 'Buscando jurisprudencia…' : 'Cargando jurisprudencia…'} />}
      {isError && <ErrorCarga titulo="No se pudo cargar la jurisprudencia." onReintentar={() => refetch()} />}

      {jurisprudencias && (
        <>
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', sm: 'row' },
              mb: 2,
            }}
          >
            <Typography color="text.secondary" aria-live="polite">
              {query ? (
                <>
                  {formatNumero(filtradas.length)} {filtradas.length === 1 ? 'resultado' : 'resultados'} para “{query}”.{' '}
                  <Button
                    size="small"
                    onClick={() => {
                      setTexto('');
                      buscar('');
                    }}
                  >
                    Ver todo el acervo
                  </Button>
                </>
              ) : (
                `${formatNumero(filtradas.length)} registros en el acervo`
              )}
            </Typography>
            <TextField
              select
              size="small"
              label="Tipo"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoJurisprudencia | 'TODOS')}
              sx={{ minWidth: 240 }}
            >
              <MenuItem value="TODOS">Todos los tipos</MenuItem>
              {Object.values(TipoJurisprudencia).map((t) => (
                <MenuItem key={t} value={t}>
                  {TIPO_JURISPRUDENCIA_LABELS[t]}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          {filtradas.length === 0 ? (
            <EstadoVacio
              titulo={query ? 'Sin jurisprudencia aplicable' : 'Aún no hay jurisprudencia'}
              descripcion={
                query
                  ? 'Prueba con otras palabras: el delito, el artículo del Código Penal o los hechos principales.'
                  : 'Sincroniza las fuentes oficiales o agrega una sentencia manualmente.'
              }
            />
          ) : (
            <TablaResponsiva
              etiqueta="Jurisprudencia"
              columnas={columnas}
              filas={filtradas}
              obtenerClave={(j) => j.id}
              obtenerHref={(j) => `/jurisprudencia/${j.id}`}
            />
          )}
        </>
      )}
    </Box>
  );
}
