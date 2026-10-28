'use client';

import { use } from 'react';
import { Box, Button } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader, Radicado } from '@penalmind/ui';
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
  const { data: expediente, isLoading, isError, refetch } = useExpedienteQuery(expedienteId);
  const { data: documentos } = useDocumentosQuery(expedienteId);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando expediente…" />;
  if (isError || !expediente) {
    return (
      <ErrorCarga
        titulo="No se pudo abrir el expediente."
        descripcion="Puede que no exista o que no tengas acceso."
        onReintentar={() => refetch()}
      />
    );
  }

  const cliente = expediente.cliente
    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
    : 'Expediente';
  const hayTextoExtraido = (documentos ?? []).some((documento) =>
    documento.versiones.some((version) => version.estadoOcr === EstadoOcr.COMPLETADO),
  );

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Chat IA', href: '/ia' }, { label: cliente }]}
        titulo={cliente}
        descripcion={
          expediente.numeroRadicado ? (
            <>
              Radicado <Radicado valor={expediente.numeroRadicado} />
              {expediente.delito ? `, ${expediente.delito}` : ''}
            </>
          ) : (
            expediente.delito
          )
        }
        acciones={
          <Button href={`/expedientes/${expedienteId}`} variant="outlined">
            Ver expediente
          </Button>
        }
      />

      <ChatPanel
        expedienteId={expedienteId}
        warningMessage={
          hayTextoExtraido
            ? undefined
            : 'Este expediente aún no tiene documentos con texto extraído. Puedes preguntar por jurisprudencia en general, pero Claude no tendrá contexto del caso hasta que subas documentos.'
        }
      />
    </Box>
  );
}
