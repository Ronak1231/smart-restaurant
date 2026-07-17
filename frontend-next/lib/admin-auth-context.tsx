"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { adminApi, getToken, setToken, clearToken } from "./admin-api";
import { ApiError } from "./api";

interface AdminAuthContextValue {
  username: string | null;
  role: "admin" | "staff" | null;
  isAdmin: boolean;
  status: "checking" | "authed" | "guest";
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  applyToken: (token: string) => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [username, setUsername] = useState<string | null>(null);
  const [role, setRole] = useState<"admin" | "staff" | null>(null);
  const [status, setStatus] = useState<"checking" | "authed" | "guest">("checking");

  const loadMe = async () => {
    const token = getToken();
    if (!token) {
      setStatus("guest");
      return;
    }
    try {
      const me = await adminApi.me();
      setUsername(me.username);
      setRole(me.role);
      setStatus("authed");
    } catch {
      clearToken();
      setUsername(null);
      setRole(null);
      setStatus("guest");
    }
  };

  useEffect(() => {
    loadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (u: string, p: string) => {
    const res = await adminApi.login(u, p);
    setToken(res.access_token);
    await loadMe();
  };

  const applyToken = (token: string) => {
    setToken(token);
    loadMe();
  };

  const logout = () => {
    clearToken();
    setUsername(null);
    setRole(null);
    setStatus("guest");
  };

  return (
    <AdminAuthContext.Provider
      value={{
        username,
        role,
        isAdmin: role === "admin",
        status,
        login,
        logout,
        refreshMe: loadMe,
        applyToken,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

export { ApiError };
