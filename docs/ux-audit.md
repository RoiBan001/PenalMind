# Auditoría de UX/UI — PenalMind

Fecha: 27 de octubre de 2026. Alcance: `apps/web` (Next.js 16 + MUI 9 + Tailwind 4).

**Método.** Recorrido con Playwright de 19 pantallas en móvil (390×844, táctil) y escritorio (1440×900), con capturas de página completa, medición de desbordes y objetivos táctiles, y análisis de accesibilidad con axe-core (WCAG 2.1 AA). El código se revisó contra las [Web Interface Guidelines de Vercel](https://github.com/vercel-labs/web-interface-guidelines).

**Usuarios considerados.** Abogados penalistas en Colombia, sus asistentes y el administrador de la firma (roles `ADMIN`, `ABOGADO` y `ASISTENTE`). Trabajan sesiones largas con mucho texto, en escritorio en la oficina y en el celular en los juzgados, y dependen de radicados, fechas de audiencia y plazos procesales.

**Sin auditar.** El detalle de un reporte (no había reportes en la base) y una conversación del Chat IA (el listado no expone enlaces). Tampoco se probaron flujos que modifican datos.

---

## Alto impacto

| # | Problema | Pantalla | Por qué afecta al usuario | Solución propuesta |
|---|---|---|---|---|
| A1 | En móvil el menú lateral viene abierto en cada carga, ocupa ~60% del ancho y empuja el contenido: títulos cortados, botones fuera de pantalla, formularios de 74 px. | Todas (layout) | En el juzgado, desde el celular, el abogado no puede leer ni actuar sin cerrar el menú en cada página. | Navegación como `Drawer` temporal bajo 900 px (cerrado por defecto, con fondo oscuro y cierre al navegar); permanente en escritorio. |
| A2 | El menú no se cierra al navegar en móvil y no tiene fondo para cerrarlo con un toque. | Todas (layout) | Cada cambio de sección exige dos toques extra y el contenido sigue tapado. | Igual que A1. |
| A3 | Las tablas en móvil esconden columnas clave (fecha, fuente, estado) detrás de un deslizamiento lateral sin señal visual. | Jurisprudencia, Documentos, Clientes, Expedientes, Usuarios | El dato que se busca (fecha, estado) queda fuera de la vista y el usuario no sabe que existe. | Bajo 600 px, las filas pasan a lista de tarjetas compactas con los 3 o 4 datos esenciales; en escritorio, tabla densa. |
| A4 | Ninguna página tiene `<h1>` salvo Inicio; los títulos son `<h4>` y los subtítulos saltan a `<h6>`. | 17 pantallas | Los lectores de pantalla y la navegación por encabezados pierden la estructura del documento. | Componente `PageHeader` que siempre renderiza `<h1>`, y secciones con `<h2>`. |
| A5 | No existe un lugar visible para fechas críticas: la fecha de una audiencia es una línea más dentro de "Actuaciones", en formato crudo. | Detalle de expediente, listado de expedientes | Un plazo vencido en materia penal tiene consecuencias graves; hoy hay que leer todas las actuaciones para encontrarlo. | Carátula del expediente con el próximo plazo destacado y badges de plazo ("En 2 días", "Vencido hace 1 día") también en el listado. |
| A6 | No hay búsqueda prominente: solo existe en Jurisprudencia y los listados no se pueden filtrar. | Clientes, Expedientes, Documentos, Reportes | Con decenas de casos, encontrar un expediente por radicado o cliente obliga a recorrer la tabla. | Búsqueda en el encabezado (radicado, cliente, expediente) y campo de filtro en cada listado, con el término en la URL. |

## Impacto medio

| # | Problema | Pantalla | Por qué afecta al usuario | Solución propuesta |
|---|---|---|---|---|
| M1 | El menú no marca la sección activa en las subpáginas (compara la ruta exacta). | Todos los detalles | El usuario pierde la orientación dentro de la app. | Coincidencia por prefijo, `aria-current="page"` y migas de pan en cada detalle. |
| M2 | Con el menú cerrado sus enlaces siguen siendo enfocables; al botón ☰ le faltan `aria-expanded` y `aria-controls`. | Layout | Quien navega con teclado tabula por enlaces invisibles. | El `Drawer` de MUI resuelve el foco; `aria-expanded` en el botón. |
| M3 | Objetivos táctiles chicos en móvil: ☰ de 30×40 px, enlaces de tabla de 21 px, "Ver cliente" de 19 px. | Header, tablas, detalles | Toques fallidos en pantalla pequeña, sobre todo de pie y con prisa. | Mínimo 44×44 px en móvil para controles e íconos; filas de lista completas como zona táctil. |
| M4 | "Ver cliente" / "Ver expediente" son texto plano sin aspecto de enlace. | Detalle de expediente y documento | La relación entre registros no se descubre. | Migas de pan + enlace con color de acción y subrayado al pasar el cursor. |
| M5 | Jurisprudencia renderiza las 509 filas de una vez. | Jurisprudencia | Es la pantalla más lenta (3,4 s) y difícil de escanear. | Paginación del lado del cliente (25 por página) y filtros por tipo y corporación. |
| M6 | El texto extraído por OCR se desborda en móvil y su recuadro con scroll no es accesible por teclado. | Detalle de documento | El texto del documento, que es el insumo del caso, se lee cortado. | Bloque de lectura con `overflow-wrap: anywhere`, tipografía de lectura, medida de 68 caracteres y región enfocable. |
| M7 | Fechas en formato ISO ("2026-08-17") en actuaciones y jurisprudencia, aunque existe `formatFechaLarga` con `Intl`. | Actuaciones, Jurisprudencia | Lectura lenta y propensa a errores en un contexto donde la fecha importa. | Utilidades `formatFecha` / `formatFechaHora` / `formatRelativo` en `es-CO` usadas en todas partes. |
| M8 | El login de Keycloak está en inglés (`lang="en"`). | Login | Primera impresión incoherente para usuarios hispanohablantes. | Activar internacionalización en el realm con español por defecto (configuración de Keycloak, fuera de `apps/web`). |
| M9 | Inicio muestra "Módulo en construcción". | Inicio | La primera pantalla tras iniciar sesión no ayuda a empezar el día. | Inicio con próximas audiencias y expedientes recientes, construido con los datos que ya expone el API. |
| M10 | Los formularios no avisan si se sale con cambios sin guardar, no tienen "Cancelar" ni marcan los campos obligatorios. | Formularios de alta y edición | Se pierden resúmenes y reportes largos; no se sabe qué es obligatorio hasta enviar. | Marca de obligatorio, botón Cancelar, aviso de cambios sin guardar y errores junto al campo con foco en el primero. |
| M11 | `<ul>` con `<a>` como hijos directos (axe: *serious*). | Detalle de cliente y expediente | Los lectores de pantalla anuncian mal la lista. | Envolver cada enlace en `<li>` o usar `List` de MUI correctamente. |
| M12 | Eliminar usa `confirm()` nativo. | 7 pantallas de detalle | En móvil se ve fuera de lugar y no explica qué más se borra. | `ConfirmDialog` que nombra el registro y sus dependencias, con botón destructivo explícito. |
| M13 | Las vistas con datos solo muestran "Cargando…" en texto y no tienen estado de error ni estado vacío con acción. | Todos los listados y detalles | El usuario no distingue "no hay datos" de "falló la carga". | Componentes `Skeleton`, `EstadoVacio` (con acción) y `ErrorCarga` (con reintentar) en toda vista con datos. |

## Bajo impacto

| # | Problema | Pantalla | Por qué afecta al usuario | Solución propuesta |
|---|---|---|---|---|
| B1 | Unos 30 textos usan `...` en lugar de `…`. | Varias | Detalle tipográfico. | Reemplazar por `…`. |
| B2 | El título de la pestaña siempre es "PenalMind". | Todas | No se distinguen pestañas ni el historial. | `metadata.title` por ruta con plantilla `%s · PenalMind`. |
| B3 | `transition-all` en el menú lateral. | Layout | Anima propiedades de más. | Lo resuelve el `Drawer`; en general listar propiedades. |
| B4 | No hay enlace "saltar al contenido". | Layout | Quien usa teclado recorre todo el menú en cada página. | Enlace visible al recibir foco, apuntando a `<main id="contenido">`. |
| B5 | Encabezado de columna de acciones vacío. | Detalle de documento | Lectores de pantalla anuncian una columna sin nombre. | Texto oculto visualmente ("Acciones"). |
| B6 | La búsqueda de jurisprudencia no queda en la URL y se llama "Búsqueda semántica". | Jurisprudencia | No se puede compartir ni volver atrás; la etiqueta es jerga técnica. | Parámetro `?q=` y etiqueta "Buscar por tema, hechos o norma". |
| B7 | Advertencia de hidratación en consola. | Nuevo expediente | Posibles parpadeos del formulario. | Revisar el valor inicial dependiente del cliente. |
| B8 | Los botones de Next.js y React Query Devtools tapan contenido (solo en desarrollo). | Todas | Molestia al desarrollar y al revisar capturas. | Mover el de React Query a la esquina superior o quitarlo. |
| B9 | Los campos no tienen `autoComplete` ni `name` descriptivos. | Formularios | El navegador ofrece autocompletados equivocados. | `autoComplete="off"` en campos de negocio y valores correctos en los de persona. |
