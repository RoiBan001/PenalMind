# PenalMind

Plataforma para abogados penalistas en Colombia: expedientes, documentos con extracción de texto, jurisprudencia y análisis con IA (Claude). Monorepo con Turborepo y npm workspaces:

- `apps/web`: Next.js 16 (App Router), React 19, MUI 9, React Query.
- `apps/api`: NestJS, TypeORM y PostgreSQL.
- `packages/ui`: sistema de diseño (`@penalmind/ui`).
- `login`: tema de login de Keycloak con Keycloakify. Va aparte de los workspaces y sigue el mismo sistema de diseño; ver [login/README.md](login/README.md).

Comandos desde la raíz: `npm run typecheck`, `npm run build`, `npx turbo run lint --filter=!@penalmind/api`. El script de lint del API usa `--fix` y reformatea el backend, así que no lo corras como parte de un cambio de interfaz. Commits con `npm run commit` según `.cz-config.js`; usa el scope `ui` para cambios transversales del sistema de diseño.

Las variables de entorno viven solo en archivos `.env`, ignorados por git: `.env` en la raíz (`docker-compose.yml`), `apps/api/.env` y `apps/web/.env`. No crees plantillas `.env.example` ni subas secretos al repositorio.

## Sistema de diseño (obligatorio)

Toda pantalla nueva o modificada en `apps/web` debe seguir [docs/design-system.md](docs/design-system.md). En resumen:

- **Solo tokens y componentes base.** Nada de colores, tamaños, radios, sombras ni duraciones fijas: usa `var(--pm-…)` de `packages/ui/src/tokens.css`, la paleta del tema de MUI o las utilidades de Tailwind mapeadas. Encabezados, listados, badges, estados y confirmaciones salen de `@penalmind/ui` (`PageHeader`, `Caratula`, `TablaResponsiva`, `Etiqueta`, `BadgePlazo`, `ConfirmDialog`…) y de `apps/web/src/components/common` (`Listado`, `AccionesFormulario`, `GrupoCampos`). Si falta un componente, agrégalo al paquete en vez de resolverlo en la pantalla.
- **Estados obligatorios.** Toda vista con datos maneja carga (`CargandoLista`/`CargandoDetalle`), vacío con acción (`EstadoVacio`) y error con reintentar (`ErrorCarga`).
- **Reglas de UX.**
  - Un `<h1>` por página.
  - Acciones destructivas siempre con `ConfirmDialog`.
  - Fechas y números con `format.ts` (es-CO), nunca ISO crudo.
  - Radicados con `Radicado`.
  - Texto jurídico largo con `LecturaJuridica`.
  - Formularios con obligatorios marcados y errores junto al campo.
  - Filtros en la URL.
  - Foco visible.
  - Objetivos táctiles de 44 px en móvil.
- **Verificación antes de darla por terminada.**
  - Typecheck, lint y build sin errores.
  - Playwright en 375, 768 y 1440 px, claro y oscuro: sin scroll horizontal, sin errores de consola y sin violaciones de axe. Revisa las capturas.
  - Revisión con la skill `web-design-guidelines` sobre los archivos tocados.

La skill del proyecto `.claude/skills/penalmind-design` resume estas reglas y se activa en cualquier trabajo de interfaz.
