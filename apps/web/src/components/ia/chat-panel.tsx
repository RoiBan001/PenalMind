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
  TextField,
  Typography,
} from '@mui/material';
import { useChatHistorialQuery, useEnviarMensajeChat } from '@/hooks/use-chat';
import { RolMensajeChat, type FuenteChatMensaje } from '@/types/chat-mensaje';

function Burbuja({
  rol,
  contenido,
  fuentes,
}: {
  rol: RolMensajeChat;
  contenido: string;
  fuentes?: FuenteChatMensaje[];
}) {
  const esUsuario = rol === RolMensajeChat.USUARIO;
  return (
    <Box sx={{ display: 'flex', justifyContent: esUsuario ? 'flex-end' : 'flex-start' }}>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          maxWidth: '80%',
          bgcolor: esUsuario ? 'action.selected' : 'background.paper',
        }}
      >
        <Typography sx={{ whiteSpace: 'pre-wrap' }}>{contenido}</Typography>
        {fuentes && fuentes.length > 0 && (
          <Stack direction="row" sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
            {fuentes.map((fuente) => (
              <Chip
                key={fuente.id}
                component={Link}
                href={`/jurisprudencia/${fuente.id}`}
                clickable
                size="small"
                label={`${fuente.identificador} · ${Math.round((1 - fuente.distancia) * 100)}%`}
              />
            ))}
          </Stack>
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
          ? (error.response?.data?.message ?? 'No se pudo enviar el mensaje.')
          : 'No se pudo enviar el mensaje.',
      );
    }
  };

  return (
    <Box>
      {warningMessage && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {warningMessage}
        </Alert>
      )}

      <Stack spacing={2} sx={{ mb: 2, minHeight: 200 }}>
        {isLoading && (
          <Typography color="text.secondary">Cargando conversación...</Typography>
        )}
        {historial && historial.length === 0 && !mensajePendiente && (
          <Typography color="text.secondary">
            Escribe una pregunta sobre este expediente para empezar.
          </Typography>
        )}
        {historial?.map((mensaje) => (
          <Burbuja
            key={mensaje.id}
            rol={mensaje.rol}
            contenido={mensaje.contenido}
            fuentes={mensaje.fuentes}
          />
        ))}
        {mensajePendiente && (
          <>
            <Burbuja rol={RolMensajeChat.USUARIO} contenido={mensajePendiente} />
            <Typography color="text.secondary" sx={{ pl: 1 }}>
              Pensando...
            </Typography>
          </>
        )}
      </Stack>

      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <Stack direction="row" spacing={1}>
        <TextField
          fullWidth
          multiline
          maxRows={4}
          placeholder="Escribe tu pregunta..."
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
          variant="contained"
          disabled={!borrador.trim() || enviar.isPending}
          onClick={enviarMensaje}
        >
          Enviar
        </Button>
      </Stack>
    </Box>
  );
}
