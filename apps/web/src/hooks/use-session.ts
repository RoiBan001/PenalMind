import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

interface SessionUser {
  sub: string;
  username: string;
  name?: string;
  email?: string;
  roles: string[];
}

export function useSession() {
  const { data, isLoading, isError } = useQuery<SessionUser>({
    queryKey: ['auth', 'me'],
    queryFn: () => apiClient.get('/auth/me').then((res) => res.data),
    retry: false,
    staleTime: 60_000,
  });

  return {
    user: data ?? null,
    roles: data?.roles ?? [],
    isAuthenticated: Boolean(data) && !isError,
    isLoading,
  };
}
