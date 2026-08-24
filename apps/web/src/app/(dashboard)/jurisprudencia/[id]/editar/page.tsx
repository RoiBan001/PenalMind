'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Typography } from '@mui/material';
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
  const { data: jurisprudencia, isLoading, isError } = useJurisprudenciaQuery(id);
  const updateJurisprudencia = useUpdateJurisprudencia(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando jurisprudencia...</Typography>;
  }
  if (isError || !jurisprudencia) {
    return <Typography color="error">No se encontró la jurisprudencia.</Typography>;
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
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Editar jurisprudencia
      </Typography>
      <JurisprudenciaForm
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
