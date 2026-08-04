'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { isAxiosError } from 'axios';
import { Box, Typography } from '@mui/material';
import { ClienteForm } from '@/components/clientes/cliente-form';
import { useCreateCliente } from '@/hooks/use-clientes';
import { clienteFormDefaults } from '@/schemas/cliente.schema';

export default function NuevoClientePage() {
  const router = useRouter();
  const createCliente = useCreateCliente();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 3 }}>
        Nuevo cliente
      </Typography>
      <ClienteForm
        defaultValues={clienteFormDefaults}
        submitLabel="Crear cliente"
        isSubmitting={createCliente.isPending}
        errorMessage={errorMessage}
        onSubmit={async (values) => {
          setErrorMessage(null);
          try {
            const cliente = await createCliente.mutateAsync({
              ...values,
              email: values.email || undefined,
              telefono: values.telefono || undefined,
              direccion: values.direccion || undefined,
              ciudad: values.ciudad || undefined,
              fechaNacimiento: values.fechaNacimiento || undefined,
              notas: values.notas || undefined,
            });
            router.push(`/clientes/${cliente.id}`);
          } catch (error) {
            setErrorMessage(
              isAxiosError(error)
                ? (error.response?.data?.message ?? 'No se pudo crear el cliente.')
                : 'No se pudo crear el cliente.',
            );
          }
        }}
      />
    </Box>
  );
}
