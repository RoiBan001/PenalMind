'use client';

import { use } from 'react';
import Link from 'next/link';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useExpedienteQuery } from '@/hooks/use-expedientes';
import { useDocumentosQuery } from '@/hooks/use-documentos';
import { ChatPanel } from '@/components/ia/chat-panel';
import { EstadoOcr } from '@/types/documento';

export default function ChatIaExpedientePage({
  params,
}: {
  params: Promise<{ expedienteId: string }>;
}) {
  const { expedienteId } = use(params);
  const { data: expediente, isLoading, isError } = useExpedienteQuery(expedienteId);
  const { data: documentos } = useDocumentosQuery(expedienteId);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando expediente...</Typography>;
  }
  if (isError || !expediente) {
    return (
      <Typography color="error">
        No se encontró el expediente o no tienes acceso a él.
      </Typography>
    );
  }

  const hayTextoExtraido = (documentos ?? []).some((documento) =>
    documento.versiones.some((version) => version.estadoOcr === EstadoOcr.COMPLETADO),
  );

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
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Chat IA
          </Typography>
          <Typography color="text.secondary">
            {expediente.cliente
              ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
              : 'Expediente'}
            {expediente.numeroRadicado ? ` · ${expediente.numeroRadicado}` : ''}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button component={Link} href="/ia" variant="outlined">
            Cambiar expediente
          </Button>
          <Button
            component={Link}
            href={`/expedientes/${expedienteId}`}
            variant="outlined"
          >
            Ver expediente
          </Button>
        </Stack>
      </Stack>

      <ChatPanel
        expedienteId={expedienteId}
        warningMessage={
          hayTextoExtraido
            ? undefined
            : 'Este expediente todavía no tiene documentos con texto extraído. Puedes preguntar por jurisprudencia en general, pero la IA no tendrá contexto del caso hasta que subas documentos y termine el OCR.'
        }
      />
    </Box>
  );
}
