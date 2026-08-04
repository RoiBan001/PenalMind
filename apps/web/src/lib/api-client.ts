import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_URL,
  // El backend (BFF) maneja la sesión de Keycloak vía cookie httpOnly; el navegador nunca ve tokens.
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 401 en /auth/me significa "no autenticado" y lo maneja useSession(); cualquier otro 401
// implica que la sesión se cayó a mitad de uso, así que mandamos a re-loguear con Keycloak.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthMeRequest = error.config?.url?.includes('/auth/me');
    if (error.response?.status === 401 && !isAuthMeRequest) {
      window.location.href = `${API_URL}/auth/login`;
    }
    return Promise.reject(error);
  },
);
