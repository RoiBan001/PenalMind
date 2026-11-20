import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        keycloakify({
            themeName: "penalmind",
            accountThemeImplementation: "none",
            // Keycloak 26: un solo JAR basta.
            keycloakVersionTargets: {
                "22-to-25": false,
                "all-other-versions": "penalmind-login.jar"
            }
        })
    ]
});
