import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useAdminLogin, useAdminLogout, useGetAdminMe, getGetAdminMeQueryKey } from "@workspace/api-client-react";
import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

const TOKEN_KEY = "admin_token";

setAuthTokenGetter(() => {
  return localStorage.getItem(TOKEN_KEY);
});

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading, error } = useGetAdminMe();

  const loginMutation = useAdminLogin();
  const logoutMutation = useAdminLogout();

  const login = useCallback(async (username: string, password: string) => {
    const res = await loginMutation.mutateAsync({ data: { username, password } });
    if (res.token) {
      localStorage.setItem(TOKEN_KEY, res.token);
      queryClient.setQueryData(getGetAdminMeQueryKey(), res.user);
    }
    return res;
  }, [loginMutation, queryClient]);

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // ignore
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      queryClient.setQueryData(getGetAdminMeQueryKey(), null);
    }
  }, [logoutMutation, queryClient]);

  return {
    user: user || null,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    error
  };
}
