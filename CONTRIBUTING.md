# Guía de Contribución — PenalMind

## Convención de Commits

Este proyecto usa **[Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/)** para mantener un historial de cambios claro, generar changelogs automáticamente en el futuro y facilitar la revisión de código.

### Formato

```
<tipo>(<scope>): <descripción corta>

[cuerpo opcional]

[footer opcional]
```

- El **tipo** siempre va en inglés (estándar de la industria).
- El **scope** (ámbito) es obligatorio y debe ser uno de los módulos definidos abajo.
- La **descripción** va en **español**, en modo imperativo ("agrega", "corrige", "elimina"; no "agregado" ni "agregando").

### Tipos permitidos

| Tipo       | Cuándo usarlo                                                                 |
|------------|--------------------------------------------------------------------------------|
| `feat`     | Nueva funcionalidad para el usuario                                            |
| `fix`      | Corrección de un error                                                         |
| `docs`     | Cambios solo en documentación                                                  |
| `style`    | Formato, espacios, punto y coma, etc. (sin cambios de lógica)                  |
| `refactor` | Cambio de código que no corrige un bug ni agrega funcionalidad                 |
| `perf`     | Cambio de código que mejora el rendimiento                                     |
| `test`     | Se agregan o corrigen pruebas                                                  |
| `build`    | Cambios en el sistema de build o dependencias externas (npm, docker, etc.)     |
| `ci`       | Cambios en configuración/scripts de integración continua                      |
| `chore`    | Otros cambios que no modifican `src` ni archivos de test                       |
| `revert`   | Revierte un commit anterior                                                    |

### Scopes permitidos

Corresponden a los módulos del proyecto:

`auth` · `usuarios` · `clientes` · `expedientes` · `documentos` · `jurisprudencia` · `ia` · `reportes`

> Si un cambio no encaja claramente en un módulo (ej. algo transversal a todo el repo), se discutirá en el PR si conviene ampliar esta lista — no se debe inventar un scope nuevo sin acordarlo antes, ya que **Commitlint la validará estrictamente** (se configura en el siguiente paso del roadmap).

### Ejemplos

```
feat(expedientes): agregar carga de documentos escaneados
fix(auth): corregir extracción de roles del token de Keycloak
docs(ia): documentar el flujo de comparación con jurisprudencia
refactor(jurisprudencia): extraer lógica de embeddings a un servicio propio
chore: actualizar dependencias de turborepo
```

### Breaking changes

Si un commit `feat` o `fix` introduce un cambio incompatible con versiones anteriores, se agrega un footer:

```
feat(auth): validar tokens emitidos por Keycloak en vez de JWT propio

BREAKING CHANGE: las sesiones basadas en JWT propio dejan de ser válidas; ahora se requiere autenticarse contra Keycloak.
```

---

## Cómo hacer un commit (Commitizen)

En vez de escribir el mensaje a mano, usa el asistente interactivo, que te guía paso a paso y solo te deja elegir tipos/scopes válidos:

```bash
git add .
npm run commit
```

Esto ejecuta `cz`, que usa la configuración de [`.cz-config.js`](./.cz-config.js).

> Nota: por ahora este comando arma el mensaje correctamente, pero **todavía no hay un hook que bloquee un `git commit` manual mal formado** — eso se agrega en los siguientes pasos del roadmap (Husky + Commitlint). Mientras tanto, el uso de `npm run commit` es la forma recomendada de commitear.

---

## Próximos pasos relacionados (roadmap Fase 0)

- [ ] **Husky**: hooks de git (`pre-commit`, `commit-msg`).
- [ ] **Commitlint**: valida automáticamente que cada commit cumpla esta convención (tipos y scopes de esta guía), enganchado al hook `commit-msg` de Husky.
