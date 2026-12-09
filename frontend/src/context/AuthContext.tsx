import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getCurrentUser, login as requestLogin } from "../api/auth-service";
import { getErrorMessage, getErrorStatus, tokenKey } from "../api/client";
import type { Credentials, User } from "../types/user";

interface AuthValue {
  user: User | null;
  loading: boolean;
  error: string;
  login: (credentials: Credentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(tokenKey)));
  const [error, setError] = useState("");
  const restoreRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!localStorage.getItem(tokenKey)) return;
    const controller = new AbortController();
    restoreRequest.current = controller;
    getCurrentUser(controller.signal)
      .then((current) => { if (!controller.signal.aborted) setUser(current); })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (getErrorStatus(reason) === 401) localStorage.removeItem(tokenKey);
        else setError(getErrorMessage(reason));
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function login(credentials: Credentials) {
    const result = await requestLogin(credentials);
    restoreRequest.current?.abort();
    localStorage.setItem(tokenKey, result.token);
    setUser(result.user);
    setError("");
    setLoading(false);
  }

  function logout() {
    restoreRequest.current?.abort();
    localStorage.removeItem(tokenKey);
    setUser(null);
    setError("");
    setLoading(false);
  }

  return <AuthContext.Provider value={{ user, loading, error, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthProvider yok");
  return auth;
}
