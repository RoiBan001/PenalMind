import { Suspense, lazy } from "react";
import type { ClassKey } from "keycloakify/login";
import type { KcContext } from "./KcContext";
import { useI18n } from "./i18n";
import DefaultPage from "keycloakify/login/DefaultPage";
import Template from "./Template";
import "./esquemaColor";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/source-serif-4/latin-400.css";
import "@fontsource/source-serif-4/latin-600.css";
// Fuente única de los tokens: la misma hoja que usa apps/web.
import "../../../packages/ui/src/tokens.css";
import "./main.css";
const UserProfileFormFields = lazy(
    () => import("keycloakify/login/UserProfileFormFields")
);

const doMakeUserConfirmPassword = true;

export default function KcPage(props: { kcContext: KcContext }) {
    const { kcContext } = props;

    const { i18n } = useI18n({ kcContext });

    return (
        <Suspense>
            {(() => {
                switch (kcContext.pageId) {
                    default:
                        return (
                            <DefaultPage
                                kcContext={kcContext}
                                i18n={i18n}
                                classes={classes}
                                Template={Template}
                                doUseDefaultCss={false}
                                UserProfileFormFields={UserProfileFormFields}
                                doMakeUserConfirmPassword={doMakeUserConfirmPassword}
                            />
                        );
                }
            })()}
        </Suspense>
    );
}

// Sin PatternFly no hay fuente de íconos: main.css los dibuja con estas clases.
const classes = {
    kcFormPasswordVisibilityIconShow: "pm-icono pm-icono-mostrar",
    kcFormPasswordVisibilityIconHide: "pm-icono pm-icono-ocultar",
    kcFeedbackErrorIcon: "pm-icono pm-icono-alerta",
    kcFeedbackWarningIcon: "pm-icono pm-icono-alerta",
    kcFeedbackInfoIcon: "pm-icono pm-icono-alerta",
    kcFeedbackSuccessIcon: "pm-icono pm-icono-exito"
} satisfies { [key in ClassKey]?: string };
