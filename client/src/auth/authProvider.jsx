import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api, getToken, removeToken, setToken } from "../api";
import { AuthContext } from "./authContext";

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setTokenState] = useState(getToken);

  const me = useQuery({
    queryKey: ["me", token],
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      try {
        const data = await api("/auth/me");
        return data.user;
      } catch (error) {
        // Expired or invalid token: log out
        if (error.status === 401) {
          removeToken();
          setTokenState(null);
        }
        throw error;
      }
    },
  });

  // path is '/auth/login' or '/auth/register'
  async function authenticate(path, form) {
    const data = await api(path, { method: "POST", body: form });
    setToken(data.token);
    queryClient.setQueryData(["me", data.token], data.user);
    setTokenState(data.token);
  }

  function logout() {
    removeToken();
    setTokenState(null);
    queryClient.clear();
  }

  const value = {
    user: token ? (me.data ?? null) : null,
    isLoading: Boolean(token) && me.isPending,
    error: token && !me.data ? me.error : null,
    login: (form) => authenticate("/auth/login", form),
    register: (form) => authenticate("/auth/register", form),
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
