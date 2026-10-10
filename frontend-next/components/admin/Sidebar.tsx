"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/admin-auth-context";

const NAV = [
  { href: "/admin", label: "Dashboard", match: (p: string) => p === "/admin", adminOnly: true },
  { href: "/admin/revenue", label: "Revenue", match: (p: string) => p.startsWith("/admin/revenue"), adminOnly: true },
  { href: "/admin/orders", label: "Live Orders", match: (p: string) => p.startsWith("/admin/orders"), adminOnly: false },
  { href: "/admin/menu", label: "Menu", match: (p: string) => p.startsWith("/admin/menu"), adminOnly: true },
  { href: "/admin/users", label: "Users", match: (p: string) => p.startsWith("/admin/users"), adminOnly: true },
  { href: "/admin/settings", label: "Settings", match: (p: string) => p.startsWith("/admin/settings"), adminOnly: false },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { username, role, isAdmin, logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  const visibleNav = NAV.filter((item) => isAdmin || !item.adminOnly);

  return (
    <aside className="md:w-60 md:min-h-screen bg-ink text-paper flex md:flex-col shrink-0">
      <div className="px-6 pt-8 pb-6 hidden md:block">
        <p className="font-mono text-[11px] tracking-[0.2em] text-saffron uppercase">
          Back of house
        </p>
        <h1 className="font-display text-3xl mt-1 leading-none">Tandoor &amp; Table</h1>
      </div>

      <nav className="flex md:flex-col md:px-3 md:gap-1 px-2 py-2 md:py-0 gap-1 overflow-x-auto">
        {visibleNav.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap px-4 py-2.5 rounded-card text-sm font-medium transition-colors ${
                active
                  ? "bg-saffron text-ink"
                  : "text-paper/70 hover:text-paper hover:bg-paper/5"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-6 py-6 border-t border-paper/10 hidden md:block">
        <p className="text-xs text-paper/50">Signed in as</p>
        <p className="font-mono text-sm text-paper truncate">{username}</p>
        {role && (
          <p className="text-[10px] font-mono uppercase tracking-wide text-saffron/80 mt-0.5">
            {role}
          </p>
        )}
        <button
          onClick={handleLogout}
          className="mt-3 text-xs font-medium text-chili hover:text-paper transition-colors"
        >
          Log out →
        </button>
      </div>
    </aside>
  );
}
