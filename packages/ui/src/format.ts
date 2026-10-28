// Formato de fechas y numeros en español de Colombia. Toda fecha visible en
// la app pasa por aqui: nunca mostrar ISO crudo ("2026-08-17").
const LOCALE = 'es-CO';

const fechaCorta = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
const fechaLarga = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
const fechaConDia = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' });
const fechaHora = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
const numero = new Intl.NumberFormat(LOCALE);

// "2026-08-17" se interpreta en hora local, no UTC: new Date("2026-08-17")
// en Colombia (UTC-5) daria el 16 de agosto.
export function parseFecha(valor: string | Date): Date {
  if (valor instanceof Date) return valor;
  const soloFecha = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (soloFecha) {
    const [, a, m, d] = soloFecha;
    return new Date(Number(a), Number(m) - 1, Number(d));
  }
  return new Date(valor);
}

/** "3 sep. 2024" */
export function formatFecha(valor: string | Date): string {
  return fechaCorta.format(parseFecha(valor));
}

/** "3 de septiembre de 2024" */
export function formatFechaLarga(valor: string | Date): string {
  return fechaLarga.format(parseFecha(valor));
}

/** "jueves, 29 de octubre" */
export function formatFechaConDia(valor: string | Date): string {
  return fechaConDia.format(parseFecha(valor));
}

/** "3 sep. 2024, 9:00 a. m." */
export function formatFechaHora(valor: string | Date): string {
  return fechaHora.format(parseFecha(valor));
}

export function formatNumero(valor: number): string {
  return numero.format(valor);
}

/** Dias calendario entre hoy y la fecha (negativo si ya paso). */
export function diasHasta(valor: string | Date, hoy: Date = new Date()): number {
  const fecha = parseFecha(valor);
  const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const objetivo = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  return Math.round((objetivo.getTime() - inicio.getTime()) / 86_400_000);
}

export type TonoPlazo = 'vencido' | 'hoy' | 'proximo' | 'en-termino';

// Umbral de "proximo": una semana, el horizonte habitual para preparar una
// audiencia.
const DIAS_PROXIMO = 7;

export function describirPlazo(
  valor: string | Date,
  hoy: Date = new Date(),
): { texto: string; tono: TonoPlazo; dias: number } {
  const dias = diasHasta(valor, hoy);
  if (dias < 0) {
    const n = Math.abs(dias);
    return { texto: `Vencido hace ${n} ${n === 1 ? 'día' : 'días'}`, tono: 'vencido', dias };
  }
  if (dias === 0) return { texto: 'Hoy', tono: 'hoy', dias };
  if (dias === 1) return { texto: 'Mañana', tono: 'proximo', dias };
  return { texto: `En ${dias} días`, tono: dias <= DIAS_PROXIMO ? 'proximo' : 'en-termino', dias };
}

// Radicado CUI de 23 digitos (Ley 906): 11001-60-00-013-2024-00123-00.
// Cualquier otro formato se muestra tal cual lo escribio el usuario.
export function formatRadicado(valor: string): string {
  const digitos = valor.replace(/\D/g, '');
  if (digitos.length !== 23) return valor;
  return [
    digitos.slice(0, 5),
    digitos.slice(5, 7),
    digitos.slice(7, 9),
    digitos.slice(9, 12),
    digitos.slice(12, 16),
    digitos.slice(16, 21),
    digitos.slice(21),
  ].join('-');
}
