import CheckOutlined from '@mui/icons-material/CheckOutlined';
import ErrorOutlineOutlined from '@mui/icons-material/ErrorOutlineOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import { describirPlazo, formatFechaLarga, parseFecha, type TonoPlazo } from '../format';
import { Etiqueta, type TonoEtiqueta } from './etiqueta';

const TONO: Record<TonoPlazo, TonoEtiqueta> = {
  vencido: 'error-solido',
  hoy: 'error',
  proximo: 'advertencia',
  'en-termino': 'exito',
};

const ICONO: Record<TonoPlazo, typeof CheckOutlined> = {
  vencido: ErrorOutlineOutlined,
  hoy: ScheduleOutlined,
  proximo: ScheduleOutlined,
  'en-termino': CheckOutlined,
};

/** "En 2 días", "Hoy", "Vencido hace 1 día", con la fecha completa en el title. */
export function BadgePlazo({ fecha, hoy }: { fecha: string | Date; hoy?: Date }) {
  const { texto, tono } = describirPlazo(fecha, hoy);
  const Icono = ICONO[tono];
  return (
    <Etiqueta tono={TONO[tono]} icono={<Icono aria-hidden />} title={formatFechaLarga(fecha)}>
      <time dateTime={parseFecha(fecha).toISOString().slice(0, 10)}>{texto}</time>
    </Etiqueta>
  );
}
