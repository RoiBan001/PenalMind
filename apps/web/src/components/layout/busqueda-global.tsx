'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Autocomplete,
  Box,
  Dialog,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import { Radicado } from '@penalmind/ui';
import { getExpedientes } from '@/lib/api/expedientes';
import { getClientes } from '@/lib/api/clientes';

interface Opcion {
  tipo: 'Expedientes' | 'Clientes' | 'Jurisprudencia';
  id: string;
  titulo: string;
  detalle?: string;
  radicado?: string;
  href: string;
  texto: string;
}

const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function useOpciones(habilitado: boolean) {
  // Mismas claves que useExpedientesQuery / useClientesQuery: comparten cache.
  const expedientes = useQuery({
    queryKey: ['expedientes', 'all'],
    queryFn: () => getExpedientes(),
    enabled: habilitado,
  });
  const clientes = useQuery({ queryKey: ['clientes'], queryFn: getClientes, enabled: habilitado });

  const opciones = useMemo<Opcion[]>(() => {
    const deExpedientes = (expedientes.data ?? []).map((e) => {
      const cliente = e.cliente ? `${e.cliente.nombres} ${e.cliente.apellidos}` : 'Expediente';
      return {
        tipo: 'Expedientes' as const,
        id: e.id,
        titulo: cliente,
        detalle: e.delito,
        radicado: e.numeroRadicado,
        href: `/expedientes/${e.id}`,
        texto: normalizar([cliente, e.numeroRadicado, e.numeroRadicado?.replace(/\D/g, ''), e.delito].join(' ')),
      };
    });
    const deClientes = (clientes.data ?? []).map((c) => ({
      tipo: 'Clientes' as const,
      id: c.id,
      titulo: `${c.nombres} ${c.apellidos}`,
      detalle: `${c.tipoDocumento} ${c.numeroDocumento}`,
      href: `/clientes/${c.id}`,
      texto: normalizar(`${c.nombres} ${c.apellidos} ${c.numeroDocumento}`),
    }));
    return [...deExpedientes, ...deClientes];
  }, [expedientes.data, clientes.data]);

  return { opciones, cargando: expedientes.isLoading || clientes.isLoading };
}

function Buscador({ autoFocus, onElegir }: { autoFocus?: boolean; onElegir?: () => void }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [habilitado, setHabilitado] = useState(false);
  const [texto, setTexto] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { opciones, cargando } = useOpciones(habilitado);

  // Ctrl+K / ⌘K enfoca la busqueda desde cualquier pantalla.
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, []);

  const filtradas = useMemo(() => {
    const q = normalizar(texto.trim());
    if (!q) return [];
    const coincidencias = opciones.filter((o) => q.split(/\s+/).every((p) => o.texto.includes(p))).slice(0, 8);
    return [
      ...coincidencias,
      {
        tipo: 'Jurisprudencia' as const,
        id: 'jurisprudencia',
        titulo: `Buscar “${texto.trim()}” en jurisprudencia`,
        href: `/jurisprudencia?q=${encodeURIComponent(texto.trim())}`,
        texto: '',
      },
    ];
  }, [opciones, texto]);

  return (
    <Autocomplete<Opcion, false, false, true>
      freeSolo
      open={abierto && texto.trim().length > 0}
      onOpen={() => setAbierto(true)}
      onClose={() => setAbierto(false)}
      options={filtradas}
      filterOptions={(x) => x}
      groupBy={(o) => o.tipo}
      getOptionLabel={(o) => (typeof o === 'string' ? o : o.titulo)}
      inputValue={texto}
      onInputChange={(_, v) => setTexto(v)}
      loading={cargando}
      loadingText="Cargando…"
      noOptionsText="Sin coincidencias"
      onChange={(_, valor) => {
        if (!valor) return;
        const destino =
          typeof valor === 'string' ? `/jurisprudencia?q=${encodeURIComponent(valor)}` : valor.href;
        setTexto('');
        onElegir?.();
        router.push(destino);
      }}
      renderOption={(props, o) => {
        const { key, ...resto } = props;
        return (
          <Box component="li" key={key} {...resto} sx={{ display: 'grid !important', gap: 0.25, py: '8px !important' }}>
            <Typography sx={{ fontWeight: 500 }}>{o.titulo}</Typography>
            {(o.radicado || o.detalle) && (
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {o.radicado && <Radicado valor={o.radicado} tamano="sm" />}
                {o.detalle && <span>{o.detalle}</span>}
              </Typography>
            )}
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          inputRef={inputRef}
          autoFocus={autoFocus}
          size="small"
          placeholder="Buscar expediente, cliente o radicado…"
          onFocus={() => setHabilitado(true)}
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': 'Buscar expediente, cliente o radicado' },
            input: {
              ...params.slotProps.input,
              type: 'search',
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined fontSize="small" aria-hidden />
                </InputAdornment>
              ),
              endAdornment: (
                <Box
                  component="kbd"
                  sx={{
                    display: { xs: 'none', md: 'inline' },
                    fontFamily: 'var(--pm-font-ui)',
                    fontSize: 'var(--pm-text-xs)',
                    color: 'var(--pm-texto-secundario)',
                    border: '1px solid var(--pm-borde)',
                    borderRadius: 'var(--pm-radius-sm)',
                    px: 0.75,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Ctrl&nbsp;K
                </Box>
              ),
            },
          }}
        />
      )}
      sx={{ width: '100%' }}
    />
  );
}

/** Busqueda global: campo en el encabezado desde 600px; boton + pantalla completa en movil. */
export function BusquedaGlobal() {
  const [dialogo, setDialogo] = useState(false);
  return (
    <>
      <Box sx={{ display: { xs: 'none', sm: 'block' }, flex: 1, maxWidth: 560 }}>
        <Buscador />
      </Box>
      <IconButton
        aria-label="Buscar"
        onClick={() => setDialogo(true)}
        sx={{ display: { xs: 'inline-flex', sm: 'none' }, ml: 'auto' }}
      >
        <SearchOutlined />
      </IconButton>
      <Dialog fullScreen open={dialogo} onClose={() => setDialogo(false)} aria-label="Buscar">
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', p: 1.5, borderBottom: '1px solid var(--pm-borde)' }}>
          {/* autoFocus justificado: la persona acaba de tocar "Buscar". */}
          <Buscador autoFocus onElegir={() => setDialogo(false)} />
          <IconButton aria-label="Cerrar búsqueda" onClick={() => setDialogo(false)}>
            <CloseOutlined />
          </IconButton>
        </Box>
      </Dialog>
    </>
  );
}
