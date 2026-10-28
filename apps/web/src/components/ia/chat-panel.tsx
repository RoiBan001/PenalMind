'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { isAxiosError } from 'axios';
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import SendOutlined from '@mui/icons-material/SendOutlined';
import {
  CargandoLista,
  EstadoVacio,
  Etiqueta,
  formatFechaHora,
  LecturaJuridica,
  MarkdownLigero,
} from '@penalmind/ui';
import { useChatHistorialQuery, useEnviarMensajeChat } from '@/hooks/use-chat';
import { RolMensajeChat, type FuenteChatMensaje } from '@/types/chat-mensaje';

function Burbuja({
  rol,
  contenido,
  fuentes,
  fecha,
}: {
  rol: RolMensajeChat;
  contenido: string;
  fuentes?: FuenteChatMensaje[];
  fecha?: string;
}) {
  const esUsuario = rol === RolMensajeChat.USUARIO;
  return (
    <Box
      component="li"
      sx={{ display: 'flex', justifyContent: esUsuario ? 'flex-end' : 'flex-start', listStyle: 'none' }}
    >
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 1.5, sm: 2 },
          maxWidth: { xs: '92%', sm: '80%' },
          minWidth: 0,
          bgcolor: esUsuario ? 'var(--pm-tinta-sutil)' : 'var(--pm-superficie)',
          borderColor: esUsuario ? 'transparent' : 'var(--pm-borde)',
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 0.75 }}>
          {esUsuario ? (
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'var(--pm-tinta)' }}>
              Tú
            </Typography>
          ) : (
            <Etiqueta tono="laton" icono={<AutoAwesomeOutlined aria-hidden />}>
              Claude
            </Etiqueta>
          )}
          {fecha && (
            <Typography variant="caption" color="text.secondary">
              {formatFechaHora(fecha)}
            </Typography>
          )}
        </Box>
        {esUsuario ? (
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{contenido}</Typography>
        ) : (
          <LecturaJuridica>
            <MarkdownLigero texto={contenido} />
          </LecturaJuridica>
        )}
        {fuentes && fuentes.length > 0 && (
          <Box sx={{ mt: 1.5 }}>
            <Typography variant="caption" color="text.secondary">
              Jurisprudencia consultada
            </Typography>
            <Stack direction="row" sx={{ mt: 0.5, flexWrap: 'wrap', gap: 1 }}>
              {fuentes.map((fuente) => (
                <Chip
                  key={fuente.id}
                  component={Link}
                  href={`/jurisprudencia/${fuente.id}`}
                  clickable
                  size="small"
                  variant="outlined"
                  sx={{ fontFamily: 'var(--pm-font-mono)', fontWeight: 500 }}
                  label={`${fuente.identificador}, ${Math.round((1 - fuente.distancia) * 100)}%`}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Paper>
    </Box>
  );
}

export function ChatPanel({
  expedienteId,
  warningMessage,
}: {
  expedienteId: string;
  warningMessage?: string;
}) {
  const { data: historial, isLoading } = useChatHistorialQuery(expedienteId);
  const enviar = useEnviarMensajeChat(expedienteId);
  const [borrador, setBorrador] = useState('');
  const [mensajePendiente, setMensajePendiente] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const finRef = useRef<HTMLDivElement>(null);

  // Lleva la vista al ultimo mensaje cuando llega uno nuevo.
  useEffect(() => {
    finRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [historial?.length, mensajePendiente]);

  const enviarMensaje = async () => {
    const texto = borrador.trim();
    if (!texto || enviar.isPending) return;
    setErrorMessage(null);
    setBorrador('');
    setMensajePendiente(texto);
    try {
      await enviar.mutateAsync(texto);
      setMensajePendiente(null);
    } catch (error) {
      setMensajePendiente(null);
      setBorrador(texto);
      setErrorMessage(
        isAxiosError(error)
          ? (error.response?.data?.message ?? 'No se pudo enviar el mensaje. Tu pregunta quedó en el campo para reintentar.')
          : 'No se pudo enviar el mensaje. Tu pregunta quedó en el campo para reintentar.',
      );
    }
  };

  const vacio = historial && historial.length === 0 && !mensajePendiente;

  return (
    <Box>
      {warningMessage && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {warningMessage}
        </Alert>
      )}

      {isLoading && <CargandoLista filas={4} etiqueta="Cargando conversación…" />}
      {vacio && (
        <EstadoVacio
          compacto
          titulo="Empieza la conversación"
          descripcion="Pregunta por la estrategia, la tipificación o precedentes aplicables. Claude responde con base en este expediente y en jurisprudencia colombiana, y cita las fuentes."
        />
      )}

      <Box
        component="ol"
        aria-label="Conversación"
        aria-live="polite"
        sx={{ m: 0, p: 0, display: 'grid', gap: 2, mb: 2 }}
      >
        {historial?.map((mensaje) => (
          <Burbuja
            key={mensaje.id}
            rol={mensaje.rol}
            contenido={mensaje.contenido}
            fuentes={mensaje.fuentes}
            fecha={mensaje.createdAt}
          />
        ))}
        {mensajePendiente && (
          <>
            <Burbuja rol={RolMensajeChat.USUARIO} contenido={mensajePendiente} />
            <Box component="li" sx={{ listStyle: 'none', maxWidth: 360 }} aria-busy="true">
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Claude está revisando el expediente y la jurisprudencia…
              </Typography>
              <LinearProgress aria-label="Generando respuesta" />
            </Box>
          </>
        )}
      </Box>
      <div ref={finRef} />

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Paper
        variant="outlined"
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          void enviarMensaje();
        }}
        sx={{
          p: 1.5,
          display: 'flex',
          gap: 1,
          alignItems: 'flex-end',
          position: 'sticky',
          bottom: 'var(--pm-space-4)',
          boxShadow: 'var(--pm-sombra-1)',
        }}
      >
        <TextField
          fullWidth
          multiline
          maxRows={6}
          label="Tu pregunta"
          placeholder="¿Qué precedentes aplican a estos hechos?…"
          helperText="Enter para enviar, Shift+Enter para un salto de línea."
          autoComplete="off"
          value={borrador}
          onChange={(e) => setBorrador(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void enviarMensaje();
            }
          }}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={!borrador.trim() || enviar.isPending}
          startIcon={<SendOutlined />}
          sx={{ mb: 3.25, flexShrink: 0 }}
        >
          {enviar.isPending ? 'Enviando…' : 'Enviar'}
        </Button>
      </Paper>
    </Box>
  );
}
