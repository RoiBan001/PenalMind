// tokens.css activa el modo oscuro con data-theme en <html>. En la app lo pone MUI;
// aquí Keycloak sirve la página desde otro origen, así que seguimos al sistema operativo.
const preferenciaOscura = window.matchMedia("(prefers-color-scheme: dark)");

function aplicarEsquema() {
    document.documentElement.dataset.theme = preferenciaOscura.matches ? "dark" : "light";
}

aplicarEsquema();
preferenciaOscura.addEventListener("change", aplicarEsquema);
