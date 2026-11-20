# Login de PenalMind

Tema de Keycloak para las pantallas de acceso: inicio de sesión, cambio de contraseña temporal, cierre de sesión y errores. Está hecho con [Keycloakify 11](https://docs.keycloakify.dev/), a partir de [keycloakify-starter](https://github.com/keycloakify/keycloakify-starter).

Este proyecto no pertenece a los workspaces de npm: usa React 18 y tiene su propio `node_modules`. Los comandos se ejecutan desde `login/`.

## Dónde está cada cosa

| Archivo | Qué contiene |
|---|---|
| `src/login/Template.tsx` | Estructura común a todas las páginas, con la carátula |
| `src/login/main.css` | Todos los estilos, solo con tokens de `packages/ui/src/tokens.css` |
| `src/login/i18n.ts` | Textos propios en español |
| `src/login/KcPage.tsx` | Carga de estilos y fuentes, y clases de los íconos |
| `src/login/Acceso.stories.tsx` | Pantallas de muestra para Storybook |

El diseño sigue [docs/design-system.md](../docs/design-system.md). Las páginas no están expulsadas: se les da estilo con las clases `kc*`, para que actualizar Keycloakify sea más simple.

## Ver los cambios

```bash
npm install
npm run storybook
```

Abre `http://localhost:6006`.

## Compilar e instalar

Solo necesitas Docker; Java y Maven corren dentro del contenedor.

```bash
npm run tema:jar
docker cp dist_keycloak/penalmind-login.jar keycloak:/opt/keycloak/providers/penalmind-login.jar
docker restart keycloak
```

En Git Bash, antepón `MSYS_NO_PATHCONV=1` al comando `docker cp`.

El JAR queda en la capa del contenedor `keycloak`: si recreas el contenedor, tendrás que copiarlo de nuevo.

## Activar el tema

En la consola de Keycloak, dentro del realm **PenalMind**:

1. **Realm settings > Themes > Login theme:** `penalmind`.
2. **Realm settings > Localization:** activa **Internationalization**, deja solo `es` en los idiomas admitidos y ponlo como idioma predeterminado. Sin esto, las pantallas salen en inglés.
