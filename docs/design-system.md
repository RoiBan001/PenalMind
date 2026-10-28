# Sistema de diseño de PenalMind — "Tinta y carátula"

Este documento es la referencia obligatoria para cualquier pantalla nueva o modificada en `apps/web`. El código vive en [`packages/ui`](../packages/ui) (`@penalmind/ui`).

**Para quién es la interfaz.** Abogados penalistas en Colombia, sus asistentes y el administrador de la firma. Trabajan sesiones largas con mucho texto jurídico, en escritorio y en el celular en los juzgados, y no pueden perder un plazo. La interfaz debe transmitir **confianza, sobriedad, precisión y autoridad**.

**Idea visual.** La identidad sale del expediente judicial, no de un SaaS genérico: azul tinta de firma sobre grafito frío, latón de sello como único acento y una **carátula** que, como la cubierta del expediente físico, reúne quién es el cliente, qué radicado, en qué estado está el caso y cuál es la próxima fecha crítica.

---

## 1. Reglas en una página

1. **Solo tokens.** Ningún color, tamaño de fuente, radio, sombra ni duración fija en componentes. Se usa `var(--pm-…)`, la paleta del tema de MUI (`primary`, `text.secondary`…) o las utilidades de Tailwind mapeadas (`bg-superficie`). El lint de `packages/ui` rechaza hexadecimales.
2. **Solo componentes base** para encabezados, listados, estados, confirmaciones y badges (sección 4). Si falta uno, se agrega a `@penalmind/ui`; no se copia en la pantalla.
3. **Cada pantalla tiene un `<h1>`**, que da `PageHeader` o `Caratula`. Las secciones usan `<h2>` (`Seccion`).
4. **Toda vista con datos tiene cuatro estados**: cargando (`CargandoLista` / `CargandoDetalle`), vacío con acción (`EstadoVacio`), error con reintentar (`ErrorCarga`) y normal.
5. **Las acciones destructivas o irreversibles se confirman** con `ConfirmDialog`. Nunca `window.confirm()`.
6. **Las fechas y números pasan por `format.ts`** (`es-CO`). Nunca se muestra ISO crudo ("2026-08-17").
7. **El color nunca va solo.** Estados y plazos llevan texto, y los urgentes también un ícono.
8. **Funciona en 375 px**: sin scroll horizontal, objetivos táctiles de al menos 44 px y tablas que pasan a tarjetas (`TablaResponsiva`).
9. **Antes de dar por terminada una pantalla** se verifica con Playwright en 375, 768 y 1440 px, en claro y oscuro, y con la skill `web-design-guidelines` (sección 8).

---

## 2. Tokens

Fuente única: [`packages/ui/src/tokens.css`](../packages/ui/src/tokens.css). El tema de MUI ([`theme.ts`](../packages/ui/src/theme.ts)) y el `@theme` de Tailwind ([`apps/web/src/app/globals.css`](../apps/web/src/app/globals.css)) apuntan a estas variables. El modo oscuro cambia los valores bajo `html[data-theme="dark"]`; ese atributo lo pone `InitColorSchemeScript` antes del primer pintado, según la preferencia guardada o la del sistema.

### 2.1 Color

Todos los pares texto/fondo cumplen **WCAG AA (≥ 4,5:1)**, y los bordes de control y el foco **≥ 3:1**, en ambos modos. El contraste se verificó por cálculo; si cambias un valor, vuelve a medirlo.

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--pm-lienzo` | `#F4F5F7` | `#111418` | Fondo de la app. |
| `--pm-superficie` | `#FFFFFF` | `#181C21` | Paneles, tablas, tarjetas, campos. |
| `--pm-superficie-hundida` | `#ECEEF2` | `#1F242B` | Encabezados de tabla, controles deshabilitados, badge neutro. |
| `--pm-borde` | `#DDE1E7` | `#2D333C` | Bordes de paneles y separadores. |
| `--pm-borde-control` | `#8A93A0` | `#66707D` | Borde de inputs y botones secundarios (≥ 3:1). |
| `--pm-texto` | `#161A20` | `#E8EAED` | Texto principal (17,5:1). |
| `--pm-texto-secundario` | `#4F5866` | `#A8B0BB` | Etiquetas, metadatos, descripciones. |
| `--pm-texto-placeholder` | `#6A7381` | `#8C949F` | Placeholders (cumple 4,5:1 aunque no es obligatorio). |
| `--pm-texto-deshabilitado` | `#9AA3B0` | `#5C6470` | Solo controles deshabilitados (exentos de contraste). |
| `--pm-tinta` | `#23406E` | `#94B3E8` | **Primario.** Acciones principales, enlaces, selección, radicados. |
| `--pm-tinta-hover` / `-activa` | `#1A3157` / `#142644` | `#ABC4EE` / `#C2D5F3` | Estados del primario. |
| `--pm-tinta-sutil` | `#E9EEF6` | `#1C2A41` | Fondo de selección, ítem activo del menú, badge "Activo". |
| `--pm-sobre-tinta` | `#FFFFFF` | `#0F1B30` | Texto sobre fondo tinta. |
| `--pm-laton` / `-sutil` | `#735416` / `#F5EFE0` | `#D6B76E` / `#2B2414` | **Acento, muy escaso.** Solo contenido generado por IA ("Claude", relevancia). |
| `--pm-exito` / `-sutil` | `#2A6440` / `#E5F0E9` | `#7CC596` / `#17291F` | Plazo en término, finalizado, cerrado, texto extraído. |
| `--pm-advertencia` / `-sutil` | `#7F4C00` / `#FBEFD9` | `#E6B457` / `#2E2412` | Plazo próximo (≤ 7 días), suspendido, borrador. |
| `--pm-error` / `-sutil` | `#9E2328` / `#F8E6E6` | `#F29490` / `#331A1B` | Vencido, errores, acciones destructivas. |
| `--pm-info` / `-sutil` | `#285A87` / `#E4EDF6` | `#86B6E3` / `#172636` | Avisos neutros (`Alert severity="info"`). |
| `--pm-foco` | `#2F67C2` | `#7BA7F0` | Anillo de foco de teclado (2 px, separado 2 px). |
| `--pm-hover` | negro 5 % | blanco 6 % | Fondo al pasar el cursor sobre filas y botones neutros. |
| `--pm-scrim` | — | — | Fondo detrás de diálogos y del menú móvil. |

**Qué color usar para qué**

- Una sola acción principal por vista, con botón `contained` en tinta. El resto son secundarias (`outlined`, borde de control) o terciarias (`text`, tinta).
- El rojo es para lo destructivo y lo vencido, nunca como decoración.
- El latón **solo** para lo que produce la IA: si lo usas para otra cosa, deja de significar "esto lo generó Claude, verifícalo".
- Los fondos de estado son siempre las variantes `-sutil` con el texto en el tono fuerte. El único fondo sólido de estado es "Vencido" (`error-solido`).

### 2.2 Tipografía

Dos voces, cargadas con `next/font` (servidas desde la app):

| Familia | Token | Uso |
|---|---|---|
| **IBM Plex Sans** | `--pm-font-ui` | Toda la interfaz: títulos, controles, tablas, etiquetas. |
| **Source Serif 4** | `--pm-font-lectura` | **Texto jurídico largo**: resúmenes, texto extraído, sentencias, informes y respuestas de la IA. También la marca "PenalMind". |
| **IBM Plex Mono** | `--pm-font-mono` | Solo **radicados, identificadores de sentencia y artículos** (componente `Radicado`), con cifras tabulares. |

| Token | Tamaño | Uso (variante MUI) |
|---|---|---|
| `--pm-text-3xl` | 30 px | Título de la carátula. |
| `--pm-text-2xl` | 24 px | Título de página, `h1`. |
| `--pm-text-xl` | 20 px | Sección, `h2`. |
| `--pm-text-lg` | 17 px | Subsección (`h3`) y **cuerpo de lectura jurídica**. |
| `--pm-text-md` | 15 px | Cuerpo de interfaz, `body1`, botones. |
| `--pm-text-sm` | 13 px | Tablas densas, etiquetas, `body2`. |
| `--pm-text-xs` | 12 px | Metadatos, badges, `caption`. |

- **Pesos**: 400 normal, 500 énfasis suave (enlaces, ítems), 600 títulos y botones. No se usa 700.
- **Interlineado**: 1,25 en títulos, 1,45 en interfaz y **1,65 en lectura**.
- **Medida de lectura**: `--pm-medida-lectura: 68ch`. Todo texto jurídico va dentro de `LecturaJuridica`, que la aplica.
- **No** usar mayúsculas sostenidas en etiquetas, ni resaltar una palabra suelta de un título con otro color o cursiva.

### 2.3 Espaciado, tamaños y radios

- **Escala base de 4 px**: `--pm-space-1` (4) … `--pm-space-16` (64). En `sx` de MUI, `spacing(1)` son 8 px; usa medios pasos para 4 px (`0.5` = 4, `1.5` = 12, `2.5` = 20).
- **Controles**: `--pm-alto-control` 40 px; `--pm-alto-control-sm` 32 px; **`--pm-tactil-min` 44 px** para íconos y filas en móvil.
- **Radios por jerarquía**, no uno solo para todo: `--pm-radius-sm` 3 px (badges), `--pm-radius-md` 5 px (controles, botones, alertas), `--pm-radius-lg` 8 px (paneles, tablas, diálogos).
- **Layout**: menú de `--pm-ancho-nav` (248 px), encabezado de `--pm-alto-header` (56 px) y contenido de 1.240 px de ancho máximo.

### 2.4 Bordes y elevación

- La estructura se marca con **bordes de 1 px** (`--pm-borde`), no con sombras.
- `--pm-sombra-1`: menús, autocompletes, popovers y la barra de redacción del chat.
- `--pm-sombra-2`: diálogos.
- Nada más lleva sombra.

### 2.5 Breakpoints

Los de MUI: `xs` 0, `sm` 600, `md` 900, `lg` 1200, `xl` 1536.

- **< 600 px**: tablas pasan a tarjetas, acciones bajo el título, búsqueda global en pantalla completa.
- **< 900 px**: navegación en panel deslizable, cerrado por defecto.
- **≥ 900 px**: navegación fija.

### 2.6 Iconografía

Material Icons en su variante **Outlined** (`@mui/icons-material/*Outlined`), a 20 px (`fontSize="small"`) en interfaz y 14 px en badges. Los íconos decorativos llevan `aria-hidden`, y los botones de solo ícono, `aria-label`. Íconos con significado fijo:

| Ícono | Significado |
|---|---|
| `GavelOutlined` | Jurisprudencia |
| `FolderOutlined` | Expedientes |
| `AutoAwesomeOutlined` | IA |
| `ScheduleOutlined` | Plazo |
| `EventOutlined` | Fecha crítica |
| `ErrorOutlineOutlined` | Vencido o error |

### 2.7 Movimiento

- `--pm-dur-rapida` 120 ms (hover, foco), `--pm-dur-media` 180 ms, `--pm-dur-lenta` 240 ms (paneles); curva `--pm-ease`.
- Se animan solo `background-color`, `border-color`, `opacity` y `transform`, con las propiedades listadas (nunca `transition: all`).
- Con `prefers-reduced-motion` las duraciones pasan a 0 y el skeleton deja de brillar.
- No hay animaciones de entrada decorativas: el movimiento solo responde a una acción.

---

## 3. Tono y contenido

- **Segunda persona, voz activa, sin jerga de sistema.** "Busca por tema, hechos o norma", no "búsqueda semántica".
- **Los botones dicen exactamente qué pasa** y mantienen el verbo en todo el flujo: "Eliminar expediente" en el botón, en el diálogo y en el resultado. Nunca "Aceptar" ni "Enviar" genérico.
- **Los errores dicen qué pasó y cómo resolverlo**: "No se pudo subir el documento. Revisa el tamaño y el formato del archivo."
- **Los estados vacíos invitan a actuar**: un título que explica qué falta, una línea de contexto y el botón que lo resuelve.
- Puntos suspensivos tipográficos `…` (nunca `...`), también en estados de carga ("Guardando…") y placeholders ("Buscar expediente…").
- Mayúscula solo al inicio y en nombres propios; sin mayúsculas sostenidas.
- Nombres por cómo los entiende el usuario: "Texto extraído", no "OCR".

---

## 4. Componentes

Todos se importan de `@penalmind/ui`. Los de formulario y listado viven en `apps/web/src/components/common`.

### Estructura de página

| Componente | Cuándo | Ejemplo |
|---|---|---|
| `PageHeader` | Toda pantalla salvo el detalle de expediente. Da el `<h1>`, las migas, la descripción y las acciones. | `<PageHeader migas={[{label:'Clientes',href:'/clientes'},{label:nombre}]} titulo={nombre} acciones={…} />` |
| `Caratula` | **Solo** el detalle del expediente: radicado, estado, etapa, datos clave y próximo plazo destacado. Es el elemento distintivo; no se reutiliza como tarjeta genérica. | `<Caratula titulo={cliente} radicado={<Radicado … tamano="lg"/>} plazo={{fecha, descripcion:'Próxima audiencia'}} />` |
| `Seccion` | Bloques dentro de un detalle (`<h2>` + acción a la derecha). | `<Seccion id="documentos" titulo="Documentos" acciones={<Button>Subir documento</Button>}>` |
| `DatosLista` | Pares etiqueta/valor (`<dl>`), en 1 o 2 columnas. | `datos={[{label:'Fecha de apertura', valor: formatFechaLarga(f)}]}` |
| `Migas` | Ya incluida en `PageHeader` y `Caratula`. | — |

### Datos

| Componente | Cuándo |
|---|---|
| `Listado` (app) | **Toda pantalla de listado.** Encabezado, filtro en `?q=`, tabla responsiva, paginación y los cuatro estados. |
| `TablaResponsiva` | Tabla densa ≥ 600 px y tarjetas táctiles en móvil. Marca una columna `principal` (título y enlace) y las `esencial` (visibles en móvil); `numerica` para cifras y fechas. Pagina de 25 en 25. |
| `ListaRegistros` | Registros relacionados dentro de un detalle (actuaciones, documentos, reportes, precedentes). `<ul>/<li>` correctos, fila completa como enlace. |
| `Radicado` | Radicados, identificadores y artículos. Agrupa el CUI de 23 dígitos (`11001-60-00-013-2024-00123-00`). |
| `LecturaJuridica` | Todo texto jurídico largo. `preservarSaltos` para texto de documentos; `desplazable` para textos muy largos (queda enfocable por teclado). |
| `MarkdownLigero` | Respuestas de la IA (títulos, listas, negrita). Siempre dentro de `LecturaJuridica`. |

### Estado y retroalimentación

| Componente | Cuándo |
|---|---|
| `Etiqueta` | Badge de estado. Tonos: `tinta` (activo), `neutro`, `exito`, `advertencia`, `error`, `error-solido` (vencido), `laton` (IA). El tono de cada estado de negocio sale de [`lib/estados.ts`](../apps/web/src/lib/estados.ts), así que no se decide en la pantalla. |
| `BadgePlazo` | Cualquier fecha futura crítica. Calcula "Hoy", "Mañana", "En N días" o "Vencido hace N días", elige tono e ícono y deja la fecha completa en el `title`. Umbral de "próximo": 7 días. |
| `CargandoLista` / `CargandoDetalle` | Skeleton mientras carga React Query; anuncia "Cargando…" a lectores de pantalla. |
| `EstadoVacio` | Sin datos, o filtro sin resultados (`compacto`). Siempre con una acción si el usuario puede hacer algo. |
| `ErrorCarga` | Falló la carga: qué pasó, cómo resolverlo y "Reintentar". |
| `ConfirmDialog` | Acciones destructivas (`destructivo`) o con efectos importantes (`destructivo={false}`, p. ej. desactivar cuenta). El título nombra el registro y la descripción dice qué más se pierde. |
| `Alert` de MUI | Resultado de una acción en la misma vista (sincronización, error al guardar). |

### Formularios

| Pieza | Regla |
|---|---|
| `TextField` de MUI | `required` en los obligatorios (asterisco automático), `autoComplete="off"` en campos de negocio, `type` e `inputMode` correctos, `spellCheck={false}` en correos, documentos y radicados. |
| `GrupoCampos` (app) | Agrupa campos relacionados en un `fieldset` con título ("Identificación", "Contacto"). |
| `AccionesFormulario` (app) | Pie obligatorio: error del servidor, botón principal con "Guardando…", Cancelar (confirma si hay cambios) y nota de obligatorios. Avisa al cerrar la pestaña con cambios sin guardar. |
| Validación | Esquemas zod en `apps/web/src/schemas`, con mensajes que dicen qué escribir ("Escribe el número de documento."). Los errores van bajo cada campo; al enviar, el foco va al primero (react-hook-form). |

### Navegación

Menú lateral (`components/layout/sidebar.tsx`), búsqueda global con Ctrl+K (`busqueda-global.tsx`), selector claro/oscuro y enlace "Saltar al contenido". Los filtros de un listado viven en la URL (`useFiltroUrl`) para que se puedan compartir y deshacer con "atrás".

---

## 5. Qué hacer y qué no

| Hacer | No hacer |
|---|---|
| `sx={{ color: 'var(--pm-texto-secundario)' }}` o `color="text.secondary"` | `sx={{ color: '#4F5866' }}`, `className="text-neutral-500"` |
| `<PageHeader titulo="Reportes" />` | `<Typography variant="h4">Reportes</Typography>` |
| `formatFecha(r.updatedAt)` | `{r.updatedAt}` o `new Date(x).toLocaleDateString()` |
| `<Radicado valor={e.numeroRadicado} />` | Radicado en texto normal o en negrita |
| `<ConfirmDialog etiquetaConfirmar="Eliminar cliente" …/>` | `if (!confirm('¿Seguro?'))` |
| `<Etiqueta tono={TONO_ESTADO_EXPEDIENTE[e.estado]}>` | `<Chip color={e.estado === 'ACTIVO' ? 'success' : 'default'}>` |
| `<BadgePlazo fecha={audiencia.fecha} />` | Mostrar la fecha de la audiencia sin indicar cuánto falta |
| Estados de carga, vacío y error en cada vista | Solo `{data && …}` |
| `<LecturaJuridica>` para resúmenes y documentos | `Typography` a todo el ancho con texto largo |
| `Guardando…`, `Buscar expediente…` | `Guardando...` |
| Un solo `contained` por vista | Tres botones primarios compitiendo |
| Latón solo para lo que genera la IA | Latón como color decorativo |

---

## 6. Accesibilidad mínima

- Un `<h1>` por página y jerarquía sin saltos (`h1` → `h2` → `h3`).
- Foco visible: el tema pone un anillo `--pm-foco` de 2 px en todos los botones, enlaces y campos. Nunca `outline: none` sin reemplazo.
- Botones de solo ícono con `aria-label`; íconos decorativos con `aria-hidden`.
- Listas como `<ul>/<li>` (`ListaRegistros`, `TablaResponsiva` en móvil).
- Regiones con scroll enfocables (`LecturaJuridica desplazable`).
- Contenido asíncrono anunciado (`aria-live` en carga, paginación y chat).
- Objetivos táctiles de al menos 44 px en móvil.
- Zoom permitido: nunca `maximum-scale` ni `user-scalable=no`.

---

## 7. Cómo extender el sistema

1. **Un color o tamaño nuevo** se agrega como token en `tokens.css` (claro **y** oscuro), se mide su contraste y, si lo usará MUI, se mapea en `theme.ts`; si lo usará Tailwind, en `globals.css`. Después se documenta en la sección 2.
2. **Un patrón que aparece en dos pantallas** se vuelve componente en `packages/ui/src/components`, se exporta en `index.ts` y se agrega a la sección 4.
3. **Un estado de negocio nuevo** (por ejemplo, un `EstadoExpediente` nuevo) se registra con su tono en `lib/estados.ts`.

---

## 8. Verificación antes de dar por terminada una pantalla

1. `npm run typecheck`, `npx turbo run lint --filter=!@penalmind/api` y `npm run build` sin errores. El lint del API tiene `--fix` y reformatea el backend; no lo corras como parte de un cambio de interfaz.
2. **Playwright** en 375, 768 y 1440 px, claro y oscuro: sin scroll horizontal, un `h1`, sin errores de consola y sin violaciones de axe (WCAG 2.1 AA). Revisa las capturas, no solo los números.
3. **Skill `web-design-guidelines`** sobre los archivos tocados y corrección de lo que reporte.
4. Probar los estados: carga lenta, lista vacía, error del API, formulario enviado vacío y Cancelar con cambios.
