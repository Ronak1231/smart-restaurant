"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth-context";
import Sidebar from "@/components/admin/Sidebar";

function Guard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useAdminAuth();
  const isLoginPage = pathname.replace(/\/$/, "") === "/admin/login";

  useEffect(() => {
    if (!isLoginPage && status === "guest") {
      router.replace("/admin/login");
    }
  }, [isLoginPage, status, router]);

  if (isLoginPage) return <>{children}</>;

  if (status !== "authed") {
    return (
      <div className="min-h-screen bg-ink flex items-center justify-center">
        <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
          Checking credentials…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1 bg-paper text-ink min-h-screen">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <Guard>{children}</Guard>
    </AdminAuthProvider>
  );
}