'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader } from '@penalmind/ui';
import { JurisprudenciaForm } from '@/components/jurisprudencia/jurisprudencia-form';
import {
  useJurisprudenciaQuery,
  useUpdateJurisprudencia,
} from '@/hooks/use-jurisprudencia';
import {
  toJurisprudenciaPayload,
  type JurisprudenciaFormValues,
} from '@/schemas/jurisprudencia.schema';

export default function EditarJurisprudenciaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: jurisprudencia, isLoading, isError, refetch } = useJurisprudenciaQuery(id);
  const updateJurisprudencia = useUpdateJurisprudencia(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando jurisprudencia…" />;
  if (isError || !jurisprudencia) {
    return <ErrorCarga titulo="No se pudo cargar la jurisprudencia." onReintentar={() => refetch()} />;
  }

  const defaultValues: JurisprudenciaFormValues = {
    tipo: jurisprudencia.tipo,
    corporacion: jurisprudencia.corporacion ?? '',
    identificador: jurisprudencia.identificador,
    fecha: jurisprudencia.fecha ?? '',
    magistradoPonente: jurisprudencia.magistradoPonente ?? '',
    tema: jurisprudencia.tema ?? '',
    resumen: jurisprudencia.resumen ?? '',
    textoCompleto: jurisprudencia.textoCompleto ?? '',
    fuenteUrl: jurisprudencia.fuenteUrl ?? '',
  };

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Jurisprudencia', href: '/jurisprudencia' }, { label: jurisprudencia.identificador, href: `/jurisprudencia/${id}` }, { label: 'Editar' }]}
        titulo={`Editar ${jurisprudencia.identificador}`}
      />
      <JurisprudenciaForm
        cancelarHref={`/jurisprudencia/${id}`}
        defaultValues={defaultValues}
        submitLabel="Guardar cambios"
        isSubmitting={updateJurisprudencia.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updateJurisprudencia.mutateAsync(toJurisprudenciaPayload(values));
            router.push(`/jurisprudencia/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ??
                    'No se pudo actualizar la jurisprudencia.')
                : 'No se pudo actualizar la jurisprudencia.',
            );
          }
        }}
      />
    </Box>
  );
}
