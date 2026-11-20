import { useEffect } from "react";
import { clsx } from "keycloakify/tools/clsx";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import type { TemplateProps } from "keycloakify/login/TemplateProps";
import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import { useSetClassName } from "keycloakify/tools/useSetClassName";
import { useInitialize } from "keycloakify/login/Template.useInitialize";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";

// Los mismos datos que reúne la carátula de un expediente en la app.
const CAMPOS_CARATULA = ["Radicado", "Cliente", "Estado", "Próxima fecha"];

// Plantilla expulsada de Keycloakify: todas las páginas de acceso (login, cambio
// de contraseña, errores…) comparten esta estructura.
export default function Template(props: TemplateProps<KcContext, I18n>) {
    const {
        displayInfo = false,
        displayMessage = true,
        displayRequiredFields = false,
        headerNode,
        socialProvidersNode = null,
        infoNode = null,
        documentTitle,
        bodyClassName,
        kcContext,
        i18n,
        doUseDefaultCss,
        classes,
        children
    } = props;

    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });

    const { msg, msgStr } = i18n;

    const { realm, auth, url, message, isAppInitiatedAction, pageId } = kcContext;

    useEffect(() => {
        document.title = documentTitle ?? msgStr("loginTitle", realm.displayName || realm.name);
    }, []);

    // Ajustes a las páginas de Keycloakify sin expulsarlas: sus tabindex positivos ya
    // siguen el orden del DOM y solo hacen saltar el foco; el usuario no debe
    // corregirse ni capitalizarse en el móvil.
    useEffect(() => {
        document.querySelectorAll('[tabindex]:not([tabindex="0"], [tabindex="-1"])').forEach(elemento => elemento.removeAttribute("tabindex"));
        const usuario = document.getElementById("username");
        usuario?.setAttribute("spellcheck", "false");
        usuario?.setAttribute("autocapitalize", "none");
    });

    useSetClassName({
        qualifiedName: "html",
        className: kcClsx("kcHtmlClass")
    });

    useSetClassName({
        qualifiedName: "body",
        className: bodyClassName ?? kcClsx("kcBodyClass")
    });

    const { isReadyToRender } = useInitialize({ kcContext, doUseDefaultCss });

    if (!isReadyToRender) {
        return null;
    }

    return (
        <div className={clsx("pm-acceso", kcClsx("kcLoginClass"))}>
            <aside className="pm-caratula">
                <p className="pm-marca" translate="no">
                    PenalMind
                </p>
                <p className="pm-lema">Expedientes, documentos y jurisprudencia penal en un solo lugar.</p>
                <div className="pm-cubierta" aria-hidden="true">
                    <span className="pm-pestana">Expediente</span>
                    <div className="pm-cubierta-campos">
                        {CAMPOS_CARATULA.map(campo => (
                            <div className="pm-campo" key={campo}>
                                <span>{campo}</span>
                                <i className="pm-renglon" />
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
            <main className="pm-panel">
                <div className={clsx("pm-formulario", kcClsx("kcFormCardClass"))}>
                    <header className={kcClsx("kcFormHeaderClass")}>
                        <h1 id="kc-page-title">{headerNode}</h1>
                        {auth !== undefined && auth.showUsername && !auth.showResetCredentials && (
                            <div id="kc-username">
                                <span id="kc-attempted-username">{auth.attemptedUsername}</span>
                                <a id="reset-login" href={url.loginRestartFlowUrl}>
                                    {msg("restartLoginTooltip")}
                                </a>
                            </div>
                        )}
                        {displayRequiredFields && (
                            <p className="pm-obligatorios">
                                <span className="required">*</span> {msg("requiredFields")}
                            </p>
                        )}
                    </header>
                    <div id="kc-content">
                        <div id="kc-content-wrapper">
                            {/* App-initiated actions should not see warning messages about the need to complete the action during login. */}
                            {displayMessage && message !== undefined && (message.type !== "warning" || !isAppInitiatedAction) && (
                                <div className={clsx(`alert-${message.type}`, kcClsx("kcAlertClass"))} role="alert">
                                    {message.type === "success" && <span className={kcClsx("kcFeedbackSuccessIcon")} aria-hidden="true" />}
                                    {message.type === "warning" && <span className={kcClsx("kcFeedbackWarningIcon")} aria-hidden="true" />}
                                    {message.type === "error" && <span className={kcClsx("kcFeedbackErrorIcon")} aria-hidden="true" />}
                                    {message.type === "info" && <span className={kcClsx("kcFeedbackInfoIcon")} aria-hidden="true" />}
                                    <span
                                        className={kcClsx("kcAlertTitleClass")}
                                        dangerouslySetInnerHTML={{
                                            __html: kcSanitize(message.summary)
                                        }}
                                    />
                                </div>
                            )}
                            {children}
                            {auth !== undefined && auth.showTryAnotherWayLink && (
                                <form id="kc-select-try-another-way-form" action={url.loginAction} method="post">
                                    <div className={kcClsx("kcFormGroupClass")}>
                                        <input type="hidden" name="tryAnotherWay" value="on" />
                                        <a
                                            href="#"
                                            id="try-another-way"
                                            onClick={event => {
                                                document.forms["kc-select-try-another-way-form" as never].requestSubmit();
                                                event.preventDefault();
                                                return false;
                                            }}
                                        >
                                            {msg("doTryAnotherWay")}
                                        </a>
                                    </div>
                                </form>
                            )}
                            {socialProvidersNode}
                            {displayInfo && (
                                <div id="kc-info" className={kcClsx("kcSignUpClass")}>
                                    <div id="kc-info-wrapper" className={kcClsx("kcInfoAreaWrapperClass")}>
                                        {infoNode}
                                    </div>
                                </div>
                            )}
                            {pageId === "login.ftl" && !realm.registrationAllowed && !realm.resetPasswordAllowed && (
                                <p className="pm-ayuda">Si no tienes cuenta o olvidaste tu contraseña, escríbele al administrador de tu firma.</p>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
