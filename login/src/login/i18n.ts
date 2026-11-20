import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/** @see: https://docs.keycloakify.dev/features/i18n */
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        es: {
            loginAccountTitle: "Inicia sesión",
            usernameOrEmail: "Usuario o correo",
            doForgotPassword: "¿Olvidaste tu contraseña?",
            updatePasswordTitle: "Cambia tu contraseña",
            doSubmit: "Continuar",
            restartLoginTooltip: "Cambiar de usuario",
            errorTitle: "No se pudo completar el acceso",
            backToApplication: "Volver a la aplicación",
            logoutConfirmTitle: "Cerrar sesión",
            pageExpiredTitle: "La página expiró"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
