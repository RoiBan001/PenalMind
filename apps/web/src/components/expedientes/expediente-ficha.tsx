import { Box, Link, Paper } from '@mui/material';
import { DatosLista, Etiqueta, formatFechaLarga, LecturaJuridica } from '@penalmind/ui';
import type { Expediente } from '@/types/expediente';

/** Datos del expediente que no estan en la caratula. */
export function ExpedienteFicha({ expediente }: { expediente: Expediente }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
      <DatosLista
        datos={[
          {
            label: 'Cliente',
            valor: expediente.cliente ? (
              <Link href={`/clientes/${expediente.clienteId}`}>
                {expediente.cliente.nombres} {expediente.cliente.apellidos}
              </Link>
            ) : undefined,
          },
          {
            label: 'Fecha de apertura',
            valor: expediente.fechaApertura ? formatFechaLarga(expediente.fechaApertura) : 'Sin registrar',
          },
          {
            label: 'Compartido con',
            ancho: 'completo',
            valor:
              expediente.compartidos.length === 0 ? (
                'Solo el responsable'
              ) : (
                <Box component="span" sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                  {expediente.compartidos.map((persona) => (
                    <Etiqueta key={persona.id} tono="neutro">
                      {persona.nombre} {persona.apellido}
                    </Etiqueta>
                  ))}
                </Box>
              ),
          },
          ...(expediente.resumen
            ? [
                {
                  label: 'Resumen del caso',
                  ancho: 'completo' as const,
                  valor: <LecturaJuridica preservarSaltos>{expediente.resumen}</LecturaJuridica>,
                },
              ]
            : []),
        ]}
      />
    </Paper>
  );
}
