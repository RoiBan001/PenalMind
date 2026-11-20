import type { Meta, StoryObj } from "@storybook/react";
import { createKcPageStory } from "./KcPageStory";

const { KcPageStory: Login } = createKcPageStory({ pageId: "login.ftl" });
const { KcPageStory: CambioContrasena } = createKcPageStory({ pageId: "login-update-password.ftl" });
const { KcPageStory: PaginaError } = createKcPageStory({ pageId: "error.ftl" });
const { KcPageStory: SesionExpirada } = createKcPageStory({ pageId: "login-page-expired.ftl" });
const { KcPageStory: CerrarSesion } = createKcPageStory({ pageId: "logout-confirm.ftl" });

const meta = {
    title: "Acceso",
    component: Login
} satisfies Meta<typeof Login>;

export default meta;

type Story = StoryObj<typeof meta>;

// Como el realm actual: sin registro ni recuperación de contraseña.
export const InicioDeSesion: Story = {
    render: () => <Login kcContext={{ realm: { registrationAllowed: false, resetPasswordAllowed: false, rememberMe: false } }} />
};

export const CredencialesIncorrectas: Story = {
    render: () => (
        <Login
            kcContext={{
                realm: { registrationAllowed: false, resetPasswordAllowed: false, rememberMe: false },
                login: { username: "lrojas" },
                messagesPerField: {
                    existsError: (campo: string, ...otros: string[]) => [campo, ...otros].includes("username"),
                    getFirstError: () => "Usuario o contraseña incorrectos."
                }
            }}
        />
    )
};

// Lo primero que ve un usuario creado desde la app: su contraseña es temporal.
export const ContrasenaTemporal: Story = {
    render: () => (
        <CambioContrasena
            kcContext={{
                auth: { showUsername: true, showResetCredentials: false, attemptedUsername: "lrojas" },
                message: { type: "warning", summary: "Debes cambiar tu contraseña para activar tu cuenta." }
            }}
        />
    )
};

export const Error: Story = {
    render: () => <PaginaError kcContext={{ message: { type: "error", summary: "No se pudo completar el acceso. Vuelve a iniciar sesión." } }} />
};

export const PaginaExpirada: Story = {
    render: () => <SesionExpirada />
};

export const ConfirmarCierre: Story = {
    render: () => <CerrarSesion />
};
