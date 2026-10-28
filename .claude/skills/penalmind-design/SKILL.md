---
name: penalmind-design
description: Sistema de diseño obligatorio de PenalMind ("Tinta y carátula"). Úsala antes de crear, modificar, revisar o depurar cualquier interfaz en apps/web o packages/ui (pantallas, componentes, estilos, formularios, tablas, colores, tipografía, modo oscuro, responsive, accesibilidad o textos de la UI), aunque el pedido no mencione "diseño".
---

# Sistema de diseño de PenalMind

La referencia completa está en `docs/design-system.md`. Léela antes de tocar una pantalla que no conozcas. Tokens en `packages/ui/src/tokens.css`, tema de MUI en `packages/ui/src/theme.ts`, componentes en `packages/ui/src/components` (exportados desde `@penalmind/ui`) y piezas de app en `apps/web/src/components/common`.

## Reglas que no se negocian

1. **Solo tokens.**
   - Colores: `var(--pm-…)`, la paleta MUI (`primary`, `text.secondary`, `error`…) o Tailwind mapeado (`bg-superficie`, `text-texto-secundario`). Nunca hexadecimales ni `neutral-*`/`blue-*`.
   - Tamaños y radios: tokens (`--pm-text-*`, `--pm-radius-*`, `--pm-alto-control`, `--pm-tactil-min`). Espaciado en múltiplos de 4 px (en `sx`, `spacing(1)` = 8 px).
2. **Solo componentes base:**

   | Necesidad | Componente |
   |---|---|
   | Página | `PageHeader` (h1, migas, acciones). Solo el detalle de expediente usa `Caratula`. |
   | Secciones | `Seccion` (h2) |
   | Datos | `DatosLista` |
   | Listado | `Listado` (app), que usa `TablaResponsiva` |
   | Registros relacionados | `ListaRegistros` |
   | Estado | `Etiqueta`, con el tono de `apps/web/src/lib/estados.ts` |
   | Fechas críticas | `BadgePlazo` |
   | Radicados | `Radicado` |
   | Texto jurídico | `LecturaJuridica` |
   | Respuestas de la IA | `MarkdownLigero` dentro de `LecturaJuridica` |
   | Confirmar | `ConfirmDialog` (nunca `window.confirm`) |
   | Formularios | `GrupoCampos` + `AccionesFormulario` |

3. **Cuatro estados en toda vista con datos**: `CargandoLista`/`CargandoDetalle`, `EstadoVacio` (con acción), `ErrorCarga` (con `onReintentar`) y el normal.
4. **Fechas y números** con `formatFecha`, `formatFechaLarga`, `formatFechaHora`, `formatFechaConDia`, `formatNumero` o `describirPlazo` de `@penalmind/ui` (es-CO; `parseFecha` evita el desfase de zona horaria). Nunca ISO crudo.
5. **Color con significado:**
   - Tinta para la acción principal (un solo `contained` por vista).
   - Rojo solo para lo destructivo o vencido.
   - Latón solo para lo que genera la IA.
   - El estado siempre con texto, y si es urgente también con ícono.
6. **Accesibilidad:**
   - Un `<h1>` por página y jerarquía sin saltos.
   - Foco visible, sin `outline: none`.
   - `aria-label` en botones de solo ícono.
   - `<ul>/<li>` válidos.
   - 44 px táctiles en móvil.
   - Sin scroll horizontal en 375 px.
7. **Copia en español de Colombia:**
   - Segunda persona y voz activa.
   - Botones con el verbo exacto ("Eliminar expediente", no "Aceptar").
   - Errores con la solución.
   - `…` en lugar de `...`.
   - Sin mayúsculas sostenidas.
8. **Formularios:**
   - `required` en los obligatorios y `autoComplete="off"` en campos de negocio.
   - `type`/`inputMode` correctos y `spellCheck={false}` en correos, documentos y radicados.
   - Mensajes zod que dicen qué escribir.

## Para crear algo nuevo

- **Un color o medida** se agrega como token en `tokens.css`, en claro **y** oscuro, verificando contraste AA (texto ≥ 4,5:1, bordes y foco ≥ 3:1). Después se mapea en `theme.ts` y en `globals.css` si aplica, y se documenta.
- **Un patrón repetido** se convierte en componente en `packages/ui`, se exporta en `index.ts` y se documenta en `docs/design-system.md`.
- **Un listado nuevo** se arma con `Listado`, definiendo columnas `principal`, `esencial` y `numerica`.

## Definición de terminado

1. `npm run typecheck`, `npx turbo run lint --filter=!@penalmind/api` y `npm run build` pasan. El lint del API reformatea el backend, así que no lo corras en cambios de interfaz.
2. Playwright en 375, 768 y 1440 px, en claro y oscuro (`colorScheme: 'dark'`): sin scroll horizontal, con un `h1`, sin errores de consola y sin violaciones de axe-core. Mira las capturas.
3. Revisión con la skill `web-design-guidelines` sobre los archivos tocados, corrigiendo lo que reporte.
4. Probar carga, vacío, error, envío de formulario vacío y Cancelar con cambios.
