import { Fragment, type ReactNode } from 'react';
import Box from '@mui/material/Box';

// Subconjunto de Markdown que usan las respuestas de Claude: titulos (#),
// listas (-, *, 1.), negrita, cursiva y codigo en linea. Todo se convierte a
// elementos React (sin dangerouslySetInnerHTML), asi que el texto del
// modelo nunca se interpreta como HTML.

function enLinea(texto: string): ReactNode[] {
  const partes: ReactNode[] = [];
  const patron = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = patron.exec(texto))) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    const t = m[0];
    if (t.startsWith('**') || t.startsWith('__')) partes.push(<strong key={i++}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith('`'))
      partes.push(
        <Box component="code" key={i++} sx={{ fontFamily: 'var(--pm-font-mono)', fontSize: '0.9em' }}>
          {t.slice(1, -1)}
        </Box>,
      );
    else partes.push(<em key={i++}>{t.slice(1, -1)}</em>);
    ultimo = m.index + t.length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

type Bloque =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'parrafo'; lineas: string[] }
  | { tipo: 'lista'; ordenada: boolean; items: string[] };

function aBloques(texto: string): Bloque[] {
  const bloques: Bloque[] = [];
  for (const linea of texto.replace(/\r\n/g, '\n').split('\n')) {
    const recortada = linea.trim();
    const ultimo = bloques[bloques.length - 1];
    if (!recortada) {
      bloques.push({ tipo: 'parrafo', lineas: [] });
      continue;
    }
    const titulo = /^#{1,6}\s+(.*)$/.exec(recortada);
    const vineta = /^[-*•]\s+(.*)$/.exec(recortada);
    const numero = /^\d+[.)]\s+(.*)$/.exec(recortada);
    if (titulo) bloques.push({ tipo: 'titulo', texto: titulo[1] });
    else if (vineta || numero) {
      const ordenada = Boolean(numero);
      const item = (vineta ?? numero)![1];
      if (ultimo?.tipo === 'lista' && ultimo.ordenada === ordenada) ultimo.items.push(item);
      else bloques.push({ tipo: 'lista', ordenada, items: [item] });
    } else if (ultimo?.tipo === 'parrafo') ultimo.lineas.push(recortada);
    else bloques.push({ tipo: 'parrafo', lineas: [recortada] });
  }
  return bloques.filter((b) => b.tipo !== 'parrafo' || b.lineas.length > 0);
}

/** Renderiza la respuesta de la IA; usar dentro de LecturaJuridica. */
export function MarkdownLigero({ texto }: { texto: string }) {
  return (
    <Box sx={{ '& > * + *': { mt: 1.5 }, '& ul, & ol': { m: 0, pl: 3 }, '& li + li': { mt: 0.5 } }}>
      {aBloques(texto).map((b, i) => {
        if (b.tipo === 'titulo')
          return (
            <Box
              key={i}
              component="p"
              sx={{ fontFamily: 'var(--pm-font-ui)', fontWeight: 600, fontSize: 'var(--pm-text-md)', mt: 2.5, mb: 0 }}
            >
              {enLinea(b.texto)}
            </Box>
          );
        if (b.tipo === 'lista') {
          const Lista = b.ordenada ? 'ol' : 'ul';
          return (
            <Lista key={i}>
              {b.items.map((item, j) => (
                <li key={j}>{enLinea(item)}</li>
              ))}
            </Lista>
          );
        }
        return (
          <p key={i}>
            {b.lineas.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {enLinea(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </Box>
  );
}
