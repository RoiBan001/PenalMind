'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader } from '@penalmind/ui';
import { useSession } from '@/hooks/use-session';
import { useExpedienteQuery, useUpdateExpediente } from '@/hooks/use-expedientes';
import { canWrite } from '@/lib/permissions';
import { ExpedienteForm } from '@/components/expedientes/expediente-form';

export default function EditarExpedientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: expediente, isLoading, isError, refetch } = useExpedienteQuery(id);
  const updateExpediente = useUpdateExpediente(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !canWrite(roles)) {
      router.replace(`/expedientes/${id}`);
    }
  }, [isLoading, roles, id, router]);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando expediente…" />;
  if (isError || !expediente) {
    return (
      <ErrorCarga
        titulo="No se pudo cargar el expediente."
        descripcion="Puede que no exista o que no tengas acceso."
        onReintentar={() => refetch()}
      />
    );
  }

  const cliente = expediente.cliente
    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
    : 'Expediente';

  return (
    <Box>
      <PageHeader
        migas={[
          { label: 'Expedientes', href: '/expedientes' },
          { label: cliente, href: `/expedientes/${id}` },
          { label: 'Editar' },
        ]}
        titulo="Editar expediente"
      />
      <ExpedienteForm
        cancelarHref={`/expedientes/${id}`}
        defaultValues={{
          clienteId: expediente.clienteId,
          abogadoResponsableId: expediente.abogadoResponsableId ?? '',
          numeroRadicado: expediente.numeroRadicado ?? '',
          delito: expediente.delito ?? '',
          etapaProcesal: expediente.etapaProcesal,
          estado: expediente.estado,
          fechaApertura: expediente.fechaApertura ?? '',
          resumen: expediente.resumen ?? '',
          compartidosIds: expediente.compartidos.map((p) => p.id),
        }}
        lockClienteId
        submitLabel="Guardar cambios"
        isSubmitting={updateExpediente.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updateExpediente.mutateAsync({
              ...values,
              numeroRadicado: values.numeroRadicado || undefined,
              delito: values.delito || undefined,
              fechaApertura: values.fechaApertura || undefined,
              resumen: values.resumen || undefined,
            });
            router.push(`/expedientes/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ??
                    'No se pudo guardar el expediente.')
                : 'No se pudo guardar el expediente.',
            );
          }
        }}
      />
    </Box>
  );
}
