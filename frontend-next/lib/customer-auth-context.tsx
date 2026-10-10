"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import {
  api,
  getCustomerToken,
  setCustomerToken,
  clearCustomerToken,
  ApiError,
} from "./api";
import { Customer, CustomerRegisterPayload, CustomerLoginPayload } from "./types";

interface CustomerAuthContextValue {
  customer: Customer | null;
  status: "checking" | "authed" | "guest";
  register: (payload: CustomerRegisterPayload) => Promise<void>;
  login: (payload: CustomerLoginPayload) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [status, setStatus] = useState<"checking" | "authed" | "guest">("checking");

  const loadMe = async () => {
    const token = getCustomerToken();
    if (!token) {
      setStatus("guest");
      return;
    }
    try {
      const me = await api.me();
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

  const register = async (payload: CustomerRegisterPayload) => {
    const res = await api.register(payload);
    setCustomerToken(res.access_token);
    setCustomer(res.customer);
    setStatus("authed");
  };

  const login = async (payload: CustomerLoginPayload) => {
    const res = await api.login(payload);
    setCustomerToken(res.access_token);
    setCustomer(res.customer);
    setStatus("authed");
  };

  const logout = () => {
    clearCustomerToken();
    setCustomer(null);
    setStatus("guest");
  };

  return (
    <CustomerAuthContext.Provider
      value={{ customer, status, register, login, logout, refreshMe: loadMe }}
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
