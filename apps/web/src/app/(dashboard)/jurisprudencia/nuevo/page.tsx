'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { PageHeader } from '@penalmind/ui';
import { JurisprudenciaForm } from '@/components/jurisprudencia/jurisprudencia-form';
import { useCreateJurisprudencia } from '@/hooks/use-jurisprudencia';
import {
  jurisprudenciaFormDefaults,
  toJurisprudenciaPayload,
} from '@/schemas/jurisprudencia.schema';

export default function NuevaJurisprudenciaPage() {
  const router = useRouter();
  const createJurisprudencia = useCreateJurisprudencia();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Jurisprudencia', href: '/jurisprudencia' }, { label: 'Nueva jurisprudencia' }]}
        titulo="Nueva jurisprudencia"
      />
      <JurisprudenciaForm
        cancelarHref="/jurisprudencia"
        defaultValues={jurisprudenciaFormDefaults}
        submitLabel="Crear jurisprudencia"
        isSubmitting={createJurisprudencia.isPending}
        errorMessage={errorMessage}
        showFileUpload
        onSubmit={async (values, file) => {
          setErrorMessage(null);
          try {
            const jurisprudencia = await createJurisprudencia.mutateAsync({
              payload: toJurisprudenciaPayload(values),
              file,
            });
            router.push(`/jurisprudencia/${jurisprudencia.id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo crear la jurisprudencia.')
                : 'No se pudo crear la jurisprudencia.',
            );
          }
        }}
      />
    </Box>
  );
}
