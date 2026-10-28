'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box } from '@mui/material';
import { CargandoDetalle, ErrorCarga, PageHeader } from '@penalmind/ui';
import { usePersonaQuery, useUpdatePersona } from '@/hooks/use-personas';
import { PersonaForm } from '@/components/personas/persona-form';

export default function EditarPersonaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: persona, isLoading, isError, refetch } = usePersonaQuery(id);
  const updatePersona = useUpdatePersona(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) return <CargandoDetalle etiqueta="Cargando persona…" />;
  if (isError || !persona) {
    return <ErrorCarga titulo="No se pudo cargar la persona." onReintentar={() => refetch()} />;
  }

  return (
    <Box>
      <PageHeader
        migas={[{ label: 'Personas', href: '/personas' }, { label: `${persona.nombre} ${persona.apellido}`, href: `/personas/${id}` }, { label: 'Editar' }]}
        titulo={`Editar ${persona.nombre} ${persona.apellido}`}
      />
      <PersonaForm
        cancelarHref={`/personas/${id}`}
        defaultValues={{
          nombre: persona.nombre,
          apellido: persona.apellido,
          correo: persona.correo,
          telefono: persona.telefono ?? '',
          rol: persona.rol,
        }}
        submitLabel="Guardar cambios"
        isSubmitting={updatePersona.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updatePersona.mutateAsync({
              ...values,
              telefono: values.telefono || undefined,
            });
            router.push(`/personas/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo guardar la persona.')
                : 'No se pudo guardar la persona.',
            );
          }
        }}
      />
    </Box>
  );
}
