'use client';

import { useCallback, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/**
 * Estado de un filtro sincronizado con un parametro de la URL (?q=…), para
 * que la busqueda se pueda compartir, recargar y deshacer con "atras".
 * El valor local responde a cada tecla; la URL se reemplaza sin recargar.
 */
export function useFiltroUrl(nombre: string): [string, (valor: string) => void] {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [valor, setValorLocal] = useState(() => params.get(nombre) ?? '');

  const setValor = useCallback(
    (nuevo: string) => {
      setValorLocal(nuevo);
      const siguiente = new URLSearchParams(window.location.search);
      if (nuevo) siguiente.set(nombre, nuevo);
      else siguiente.delete(nombre);
      const query = siguiente.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [nombre, pathname, router],
  );

  return [valor, setValor];
}
