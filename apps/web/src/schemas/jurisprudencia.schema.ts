import { z } from 'zod';
import { TipoJurisprudencia } from '@/types/jurisprudencia';

export const jurisprudenciaSchema = z.object({
  tipo: z.enum(TipoJurisprudencia),
  corporacion: z.string().trim().max(255),
  identificador: z.string().trim().min(1, 'Escribe el identificador, como T-230/26 o Ley 599 de 2000.').max(150),
  fecha: z.string().trim(),
  magistradoPonente: z.string().trim().max(255),
  tema: z.string().trim().max(255),
  resumen: z.string().trim(),
  textoCompleto: z.string().trim(),
  fuenteUrl: z.string().trim().max(500),
});

export type JurisprudenciaFormValues = z.infer<typeof jurisprudenciaSchema>;

export const jurisprudenciaFormDefaults: JurisprudenciaFormValues = {
  tipo: TipoJurisprudencia.SENTENCIA_CASACION_PENAL,
  corporacion: '',
  identificador: '',
  fecha: '',
  magistradoPonente: '',
  tema: '',
  resumen: '',
  textoCompleto: '',
  fuenteUrl: '',
};

// Los campos opcionales viajan como '' en el form (default de react-hook-form);
// el backend los espera ausentes (undefined) en vez de string vacío.
export function toJurisprudenciaPayload(
  values: JurisprudenciaFormValues,
): Partial<JurisprudenciaFormValues> {
  return {
    tipo: values.tipo,
    identificador: values.identificador,
    corporacion: values.corporacion || undefined,
    fecha: values.fecha || undefined,
    magistradoPonente: values.magistradoPonente || undefined,
    tema: values.tema || undefined,
    resumen: values.resumen || undefined,
    textoCompleto: values.textoCompleto || undefined,
    fuenteUrl: values.fuenteUrl || undefined,
  };
}
