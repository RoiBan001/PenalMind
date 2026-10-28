import { Link, Paper } from '@mui/material';
import { DatosLista, formatFechaLarga } from '@penalmind/ui';
import type { Cliente } from '@/types/cliente';
import { TIPO_DOCUMENTO_LABELS } from '@/types/labels';

export function ClienteFicha({ cliente }: { cliente: Cliente }) {
  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
      <DatosLista
        datos={[
          {
            label: 'Documento',
            valor: (
              <span translate="no">
                {TIPO_DOCUMENTO_LABELS[cliente.tipoDocumento]} {cliente.numeroDocumento}
              </span>
            ),
          },
          {
            label: 'Fecha de nacimiento',
            valor: cliente.fechaNacimiento ? formatFechaLarga(cliente.fechaNacimiento) : undefined,
          },
          {
            label: 'Correo',
            valor: cliente.email ? <Link href={`mailto:${cliente.email}`}>{cliente.email}</Link> : undefined,
          },
          {
            label: 'Teléfono',
            valor: cliente.telefono ? <Link href={`tel:${cliente.telefono}`}>{cliente.telefono}</Link> : undefined,
          },
          { label: 'Dirección', valor: cliente.direccion },
          { label: 'Ciudad', valor: cliente.ciudad },
          ...(cliente.notas ? [{ label: 'Notas', valor: cliente.notas, ancho: 'completo' as const }] : []),
        ]}
      />
    </Paper>
  );
}
