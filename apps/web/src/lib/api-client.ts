import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Placeholder: aquí se inyectará el access token de Keycloak (Bearer) cuando se integre el cliente OIDC.
apiClient.interceptors.request.use((config) => {
  return config;
});

// Placeholder: manejo centralizado de errores (ej. 401 -> redirigir al login de Keycloak) cuando se integre.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);
