"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminAuthProvider, useAdminAuth } from "@/lib/admin-auth-context";
import Sidebar from "@/components/admin/Sidebar";

// Pages under /admin that require the "admin" role. Staff get redirected to Live Orders.
const ADMIN_ONLY_PREFIXES = ["/admin/menu", "/admin/users"];
const isAdminOnlyPath = (path: string) =>
  path === "/admin" || ADMIN_ONLY_PREFIXES.some((p) => path.startsWith(p));

function Guard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status, isAdmin } = useAdminAuth();
  const cleanPath = pathname.replace(/\/$/, "") || "/admin";
  const isLoginPage = cleanPath === "/admin/login";

  useEffect(() => {
    if (!isLoginPage && status === "guest") {
      router.replace("/admin/login");
    }
  }, [isLoginPage, status, router]);

  useEffect(() => {
    if (status === "authed" && !isAdmin && isAdminOnlyPath(cleanPath)) {
      router.replace("/admin/orders");
    }
  }, [status, isAdmin, cleanPath, router]);

  if (isLoginPage) return <>{children}</>;

  if (status !== "authed" || (!isAdmin && isAdminOnlyPath(cleanPath))) {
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
