'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import { useExpedientesQuery } from '@/hooks/use-expedientes';
import type { Expediente } from '@/types/expediente';

function etiquetaExpediente(expediente: Expediente): string {
  const cliente = expediente.cliente
    ? `${expediente.cliente.nombres} ${expediente.cliente.apellidos}`
    : 'Sin cliente';
  return expediente.numeroRadicado
    ? `${cliente} · ${expediente.numeroRadicado}`
    : cliente;
}

export default function ChatIaPage() {
  const router = useRouter();
  const { data: expedientes, isLoading } = useExpedientesQuery();
  const [seleccionado, setSeleccionado] = useState<Expediente | null>(null);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
        Chat IA
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Selecciona un expediente para conversar con la IA a partir de los datos
        del cliente, los documentos del caso y la jurisprudencia colombiana
        relacionada.
      </Typography>

      <Autocomplete
        options={expedientes ?? []}
        loading={isLoading}
        value={seleccionado}
        getOptionLabel={etiquetaExpediente}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        onChange={(_, expediente) => {
          setSeleccionado(expediente);
          if (expediente) router.push(`/ia/${expediente.id}`);
        }}
        renderInput={(params) => <TextField {...params} label="Expediente" />}
        sx={{ maxWidth: 480 }}
      />
    </Box>
  );
}
