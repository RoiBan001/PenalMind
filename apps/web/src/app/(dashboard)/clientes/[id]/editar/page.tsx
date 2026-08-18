'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useSession } from '@/hooks/use-session';
import { useClienteQuery, useUpdateCliente } from '@/hooks/use-clientes';
import { canWrite } from '@/lib/permissions';
import { ClienteForm } from '@/components/clientes/cliente-form';

export default function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { roles } = useSession();
  const { data: cliente, isLoading, isError } = useClienteQuery(id);
  const updateCliente = useUpdateCliente(id);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !canWrite(roles)) {
      router.replace(`/clientes/${id}`);
    }
  }, [isLoading, roles, id, router]);

  if (isLoading) {
    return <Typography color="text.secondary">Cargando cliente...</Typography>;
  }
  if (isError || !cliente) {
    return <Typography color="error">No se encontró el cliente.</Typography>;
  }

  return (
    <Box>
      <Stack
        direction="row"
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Editar cliente
        </Typography>
        <Button component={Link} href={`/clientes/${id}`} variant="outlined">
          Volver
        </Button>
      </Stack>
      <ClienteForm
        defaultValues={{
          tipoDocumento: cliente.tipoDocumento,
          numeroDocumento: cliente.numeroDocumento,
          nombres: cliente.nombres,
          apellidos: cliente.apellidos,
          email: cliente.email ?? '',
          telefono: cliente.telefono ?? '',
          direccion: cliente.direccion ?? '',
          ciudad: cliente.ciudad ?? '',
          fechaNacimiento: cliente.fechaNacimiento ?? '',
          notas: cliente.notas ?? '',
          estado: cliente.estado,
        }}
        submitLabel="Guardar cambios"
        isSubmitting={updateCliente.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            await updateCliente.mutateAsync({
              ...values,
              email: values.email || undefined,
              telefono: values.telefono || undefined,
              direccion: values.direccion || undefined,
              ciudad: values.ciudad || undefined,
              fechaNacimiento: values.fechaNacimiento || undefined,
              notas: values.notas || undefined,
            });
            router.push(`/clientes/${id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo guardar el cliente.')
                : 'No se pudo guardar el cliente.',
            );
          }
        }}
      />
    </Box>
  );
}
