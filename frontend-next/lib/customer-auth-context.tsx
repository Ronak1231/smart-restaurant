"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  customerApi,
  getCustomerToken,
  setCustomerToken,
  clearCustomerToken,
} from "./customer-api";
import { CustomerOut, CustomerRegisterInput } from "./types";
import { ApiError } from "./api";

interface CustomerAuthContextValue {
  customer: CustomerOut | null;
  isLoggedIn: boolean;
  status: "checking" | "authed" | "guest";
  login: (email: string, password: string) => Promise<void>;
  register: (payload: CustomerRegisterInput) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerOut | null>(null);
  const [status, setStatus] = useState<"checking" | "authed" | "guest">("checking");

  const loadMe = async () => {
    const token = getCustomerToken();
    if (!token) {
      setStatus("guest");
      return;
    }
    try {
      const me = await customerApi.me();
      setCustomer(me);
      setStatus("authed");
    } catch {
      clearCustomerToken();
      setCustomer(null);
      setStatus("guest");
    }
  };

  useEffect(() => {
    loadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email: string, password: string) => {
    const res = await customerApi.login(email, password);
    setCustomerToken(res.access_token);
    await loadMe();
  };

  const register = async (payload: CustomerRegisterInput) => {
    const res = await customerApi.register(payload);
    setCustomerToken(res.access_token);
    await loadMe();
  };

  const logout = () => {
    clearCustomerToken();
    setCustomer(null);
    setStatus("guest");
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isLoggedIn: status === "authed",
        status,
        login,
        register,
        logout,
        refreshMe: loadMe,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}

export { ApiError };
