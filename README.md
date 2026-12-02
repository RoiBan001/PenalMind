<h1 align="center">⚖️ PenalMind</h1>

<p align="center">
  <b>Plataforma LegalTech con IA para abogados penalistas en Colombia.</b><br/>
  Gestiona expedientes y documentos, mantiene una base de jurisprudencia que se actualiza sola desde fuentes oficiales<br/>
  y usa IA para contrastar los hechos de un caso con los precedentes aplicables.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS_11-E0234E?style=flat-square&logo=nestjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeORM-FE0803?style=flat-square&logo=typeorm&logoColor=white"/>
  <img src="https://img.shields.io/badge/Keycloak-4D4D4D?style=flat-square&logo=keycloak&logoColor=white"/>
  <img src="https://img.shields.io/badge/Claude_API-D97757?style=flat-square&logo=anthropic&logoColor=white"/>
  <img src="https://img.shields.io/badge/MinIO_/_S3-C72E49?style=flat-square&logo=minio&logoColor=white"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white"/>
  <img src="https://img.shields.io/badge/Turborepo-EF4444?style=flat-square&logo=turborepo&logoColor=white"/>
</p>

<!-- TODO (Steban): agrega aquí un GIF o captura del dashboard y del chat con IA.
     Guárdalas en docs/img/ y descomenta la línea de abajo. Es lo primero que mira un reclutador. -->
<!-- <p align="center"><img src="docs/img/demo.gif" alt="Demo de PenalMind" width="850"/></p> -->

<p align="center">
  📘 <a href="docs/manual-de-usuario/PenalMind-Manual-de-Usuario.pdf">Manual de usuario</a> ·
  🎨 <a href="docs/design-system.md">Sistema de diseño</a> ·
  🧭 <a href="docs/ux-audit.md">Auditoría UX</a>
</p>

---

## 📌 El problema

Para armar una estrategia de defensa, un abogado penalista tiene que leer expedientes extensos e identificar los hechos relevantes y los tipos penales. Después debe buscar a mano precedentes de la Corte Suprema, la Corte Constitucional y la legislación vigente. Las fuentes están dispersas, cambian con frecuencia y casi ninguna ofrece una API.

## 💡 Qué hace PenalMind

- **Gestión del caso:** clientes, personas vinculadas, expedientes, actuaciones (historial del proceso) y reportes.
- **Gestión documental con versiones:** subida de PDF e imágenes a almacenamiento S3-compatible (MinIO), descarga por URL firmada y extracción de texto (pdf-parse y OCR con Tesseract para imágenes).
- **Base de jurisprudencia que se actualiza sola:**
  - **Corte Constitucional** y **SUIN-Juriscol** vía los datasets abiertos de **datos.gov.co** (API Socrata).
  - **Sala de Casación Penal** de la Corte Suprema, procesando los **boletines PDF de la Relatoría**, porque esta fuente no tiene API.
  - Detección de **cambios de vigencia** (p. ej. una ley derogada) con historial de cambios por registro.
- **Búsqueda de jurisprudencia** en lenguaje natural sobre texto completo en español.
- **Análisis con IA por expediente:** extrae los hechos del caso, encuentra precedentes relevantes y genera un informe comparativo.
- **Chat con el expediente:** conversación de varios turnos con los documentos del caso y los precedentes como contexto.
- **Control de acceso por roles:** `admin`, `abogado` y `asistente`, con administración de usuarios integrada a Keycloak.

## 🏗️ Arquitectura

Monorepo con **Turborepo + npm workspaces**. El backend es un **monolito modular** en NestJS, con un módulo por dominio.

```mermaid
flowchart LR
    U[Abogado] --> WEB[apps/web<br/>Next.js 16 · React 19 · MUI]
    U -. login .-> KC[Keycloak<br/>tema propio con Keycloakify]
    WEB -->|REST + cookie de sesión| API[apps/api · NestJS 11]
    API -->|OIDC + PKCE| KC
    API --> DB[(PostgreSQL<br/>TypeORM + migraciones<br/>búsqueda full-text)]
    API --> S3[(MinIO / S3<br/>documentos versionados)]
    API --> AI[Claude API<br/>extracción · ranking · informes · chat]
    API --> ING[Ingesta de jurisprudencia]
    ING --> GOV[datos.gov.co<br/>Corte Constitucional · SUIN-Juriscol]
    ING --> CSJ[Boletines PDF<br/>Sala de Casación Penal]
```

```
apps/
  api/        NestJS: auth, usuarios, clientes, personas, expedientes, documentos, jurisprudencia (IA), reportes
  web/        Next.js App Router: dashboard, formularios con React Hook Form + Zod, React Query, Zustand
login/        Tema de login de Keycloak (Keycloakify + Storybook)
packages/
  ui/         Sistema de diseño compartido (@penalmind/ui): tokens, componentes base, tema MUI
docs/         Manual de usuario, sistema de diseño, auditoría UX
```

## 🧠 Decisiones técnicas

**1. De embeddings a búsqueda full-text + IA.**
La primera versión buscaba jurisprudencia con embeddings (Voyage AI + pgvector). La cambié por **búsqueda de texto completo en español de PostgreSQL** con una columna `tsvector` generada y pesos por campo: identificador y tema (A), resumen (B), texto completo (C). Funciona en dos pasos: la IA traduce la consulta del abogado a términos jurídicos que sí aparecen en las sentencias, y después re-ordena los candidatos por relevancia. Se eliminó un proveedor externo y el costo de vectorizar, y cada resultado sigue siendo trazable a su fuente.

**2. Ingesta robusta de fuentes sin API.**
La Sala de Casación Penal solo ofrece un formulario JSF con sesión. En cambio, sus boletines son PDF estables y ya traen resumen, hechos y temática por sentencia. El servicio de ingesta los descarga, segmenta cada entrada por su cita (`SP456-2026(66518)…`) y guarda la URL de origen para auditar cada registro.

**3. Control de costos de IA.**
- Modelo económico (Claude Haiku) para extracción, resúmenes y chat.
- **Structured outputs** (JSON Schema) para respuestas que siempre cumplen el esquema, sin parseo frágil.
- **Prompt caching** del contexto del expediente en el chat: los mensajes siguientes leen ese contexto desde caché a una fracción del costo.
- Tope de tokens por respuesta y **cupo por corrida** en las tareas de mantenimiento, para no consumir créditos de golpe.
- Generar un análisis se trata como acción de escritura (requiere permiso de colaborar, no solo de ver).

**4. Autenticación delegada en Keycloak.**
Flujo **OpenID Connect Authorization Code + PKCE**. El backend guarda la sesión y entrega al navegador solo una cookie firmada, así que los tokens nunca llegan al frontend. Los roles se validan con guards y decoradores de NestJS (`@Roles`, `@CurrentUser`), y los usuarios se administran desde la app vía Keycloak Admin API.

**5. Esquema versionado.**
El modelo de datos evoluciona con **migraciones de TypeORM** (8 a la fecha), no con `synchronize`.

**6. Sistema de diseño propio.**
`@penalmind/ui` define tokens y componentes base que comparten el dashboard y el login de Keycloak. Las vistas deben manejar estados de carga, vacío y error, ser accesibles (foco visible, objetivos táctiles de 44 px) y responsivas (375 / 768 / 1440 px, modo claro y oscuro).

## 🛠️ Stack

| Capa | Tecnología |
|---|---|
| Backend | NestJS 11, TypeScript, TypeORM, class-validator, @nestjs/schedule |
| Base de datos | PostgreSQL 16 (búsqueda full-text en español) |
| Autenticación | Keycloak (OIDC + PKCE con `openid-client`), Keycloak Admin Client, Keycloakify |
| IA | Claude API (`@anthropic-ai/sdk`): structured outputs, prompt caching |
| Documentos | MinIO / AWS S3 SDK (URLs firmadas), pdf-parse, Tesseract.js |
| Frontend | Next.js 16 (App Router), React 19, MUI 9, Tailwind CSS 4, React Query, Zustand, React Hook Form + Zod |
| Tooling | Turborepo, ESLint, Prettier, Jest, Commitizen (commits convencionales), Storybook |
| Infraestructura | Docker Compose (PostgreSQL + MinIO) |

## 🚀 Cómo ejecutarlo

**Requisitos:** Node.js ≥ 24, Docker y una instancia de Keycloak con un realm y un cliente configurados.

```bash
git clone https://github.com/RoiBan001/PenalMind.git
cd PenalMind
npm install

# 1. Infraestructura (PostgreSQL + MinIO)
docker compose up -d

# 2. Variables de entorno (ver tabla de abajo)
#    .env en la raíz · apps/api/.env · apps/web/.env

# 3. Migraciones
npm run migration:run --workspace=@penalmind/api

# 4. API + web en modo desarrollo
npm run dev
```

La API queda en `http://localhost:3001` y la web en `http://localhost:3000`. La consola de MinIO queda en `http://localhost:9001`.

<details>
<summary><b>Variables de entorno</b></summary>

| Archivo | Variables |
|---|---|
| `.env` (raíz) | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD` |
| `apps/api/.env` | `PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `MINIO_ENDPOINT`, `MINIO_PUBLIC_ENDPOINT`, `MINIO_ROOT_USER`, `KEYCLOAK_ISSUER`, `KEYCLOAK_CLIENT_ID`, `KEYCLOAK_CLIENT_SECRET`, `KEYCLOAK_REDIRECT_URI`, `SESSION_COOKIE_NAME`, `SESSION_COOKIE_SECRET`, `ANTHROPIC_API_KEY` |
| `apps/web/.env` | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SESSION_COOKIE_NAME` |

Los archivos `.env` están en `.gitignore`: nunca subas claves reales al repositorio.
</details>

## 📍 Estado y próximos pasos

PenalMind está en desarrollo activo (34 commits, flujo `develop` → `main` con pull requests).

- [ ] Ampliar la cobertura de tests (unitarios de servicios y e2e de los flujos principales)
- [ ] Guardar las sesiones en Redis para poder escalar la API horizontalmente
- [ ] Reactivar la sincronización programada de jurisprudencia (cron cada 30 min)
- [ ] OCR página por página para PDF escaneados sin capa de texto
- [ ] Pipeline de CI/CD con GitHub Actions y despliegue en AWS
- [ ] Exportación de informes a PDF

## 👤 Autor

**Steban Rivera**, Backend Developer
[LinkedIn](https://www.linkedin.com/in/steban-rivera-1565a1346/) · [GitHub](https://github.com/RoiBan001)

---

<sub>© Steban Rivera. Todos los derechos reservados. El código se publica para fines de portafolio; no se concede licencia de uso comercial.</sub>
